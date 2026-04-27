from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List
import datetime
import razorpay
import os
import hmac
import hashlib
from dotenv import load_dotenv
from ai_service import get_assistant_response

from database import engine, Base, get_db
import models, schemas

load_dotenv()

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Nandhi Inn Lodge API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict this
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize Razorpay client
razorpay_client = razorpay.Client(auth=(os.getenv("RAZORPAY_KEY_ID"), os.getenv("RAZORPAY_KEY_SECRET")))

@app.on_event("startup")
def seed_rooms():
    db = next(get_db())
    if db.query(models.Room).count() == 0:
        # Seed 10 AC rooms (101-110)
        for i in range(1, 11):
            db.add(models.Room(room_number=f"{100+i}", type=models.RoomType.AC))
        # Seed 12 Non-AC rooms (111-122)
        for i in range(1, 13):
            db.add(models.Room(room_number=f"{110+i}", type=models.RoomType.NON_AC))
        db.commit()

@app.get("/")
def read_root():
    return {"message": "Welcome to Nandhi Inn Lodge API"}

@app.get("/api/rooms", response_model=List[schemas.Room])
def get_rooms(db: Session = Depends(get_db)):
    rooms = db.query(models.Room).all()
    return rooms

@app.get("/api/images")
def get_images(folder: str):
    """Returns a list of image URLs for a given folder in frontend/public/images"""
    base_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "frontend", "public", "images"))
    target_path = os.path.join(base_path, folder)
    
    # Security check to prevent path traversal
    if not os.path.normpath(target_path).startswith(base_path):
        raise HTTPException(status_code=400, detail="Invalid folder path")
        
    if not os.path.exists(target_path):
        return []
        
    files = []
    for f in os.listdir(target_path):
        if f.lower().endswith(('.png', '.jpg', '.jpeg', '.webp', '.avif', '.mp4', '.webm')):
            files.append(f"/images/{folder}/{f}")
    return files

@app.post("/api/bookings/create-order")
def create_order(order_req: schemas.PaymentOrderRequest):
    try:
        # amount is in INR, razorpay expects paise (amount * 100)
        # Adding 2.4% fee
        base_amount = order_req.amount
        fee = base_amount * 0.024
        total_amount = base_amount + fee
        amount_in_paise = int(total_amount * 100)
        
        order = razorpay_client.order.create({
            "amount": amount_in_paise,
            "currency": order_req.currency,
            "payment_capture": "1"
        })
        return {"order_id": order["id"], "amount": amount_in_paise, "currency": order["currency"]}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/bookings/verify")
def verify_payment_and_book(req: schemas.VerifyPaymentRequest, db: Session = Depends(get_db)):
    # Verify signature
    try:
        razorpay_client.utility.verify_payment_signature({
            'razorpay_order_id': req.razorpay_order_id,
            'razorpay_payment_id': req.razorpay_payment_id,
            'razorpay_signature': req.razorpay_signature
        })
    except razorpay.errors.SignatureVerificationError:
        raise HTTPException(status_code=400, detail="Invalid payment signature")

    # If verification is successful, create booking
    booking_data = req.booking_details
    new_booking = models.Booking(
        customer_name=booking_data.customer_name,
        contact=booking_data.contact,
        type=booking_data.type,
        check_in=booking_data.check_in,
        check_out=booking_data.check_out,
        total_paid=booking_data.total_paid,
        extra_beds=booking_data.extra_beds,
        email=booking_data.email,
        address=booking_data.address,
        city=booking_data.city,
        state=booking_data.state,
        country=booking_data.country,
        gst_number=booking_data.gst_number,
        special_requests=booking_data.special_requests,
        status=models.BookingStatus.CONFIRMED,
        razorpay_order_id=req.razorpay_order_id,
        razorpay_payment_id=req.razorpay_payment_id
    )
    db.add(new_booking)
    db.commit()
    db.refresh(new_booking)

    # Link rooms to booking and update calendar
    for room_id in booking_data.room_ids:
        db.add(models.BookingRoom(booking_id=new_booking.id, room_id=room_id))
        
        # Add to inventory calendar for each day
        current_date = booking_data.check_in
        while current_date < booking_data.check_out:
            db.add(models.InventoryCalendar(date=current_date, room_id=room_id, booking_id=new_booking.id))
            current_date += datetime.timedelta(days=1)
            
    db.commit()
    return {"status": "success", "booking_id": new_booking.id}

@app.post("/api/admin/login")
def admin_login(login: schemas.AdminLogin):
    if login.username == "Manager" and login.password == "Bharath@8688":
        return {"token": "fake-jwt-token"}
    raise HTTPException(status_code=401, detail="Invalid credentials")

@app.post("/api/bookings/check-availability")
def check_availability(req: schemas.CheckAvailabilityRequest, db: Session = Depends(get_db)):
    room_type_enum = models.RoomType.AC if req.room_type == "AC" else models.RoomType.NON_AC
    all_rooms = db.query(models.Room).filter(models.Room.type == room_type_enum).all()
    
    overlapping_bookings = db.query(models.Booking).filter(
        models.Booking.status == models.BookingStatus.CONFIRMED,
        models.Booking.check_in < req.check_out,
        models.Booking.check_out > req.check_in
    ).all()
    
    overlapping_booking_ids = [b.id for b in overlapping_bookings]
    booked_room_ids = set()
    if overlapping_booking_ids:
        booked_rooms = db.query(models.BookingRoom).filter(models.BookingRoom.booking_id.in_(overlapping_booking_ids)).all()
        booked_room_ids = {br.room_id for br in booked_rooms}
    
    for room in all_rooms:
        if room.id not in booked_room_ids:
            return {"available": True, "room_id": room.id}
            
    return {"available": False}

@app.get("/api/admin/bookings", response_model=List[schemas.Booking])
def get_all_bookings(db: Session = Depends(get_db)):
    return db.query(models.Booking).all()

@app.post("/api/admin/bookings/offline")
def offline_booking(booking_data: schemas.BookingCreate, db: Session = Depends(get_db)):
    new_booking = models.Booking(
        customer_name=booking_data.customer_name,
        contact=booking_data.contact,
        type=models.BookingType.OFFLINE,
        check_in=booking_data.check_in,
        check_out=booking_data.check_out,
        total_paid=booking_data.total_paid,
        extra_beds=booking_data.extra_beds,
        status=models.BookingStatus.CONFIRMED
    )
    db.add(new_booking)
    db.commit()
    db.refresh(new_booking)

    # Link rooms
    for room_id in booking_data.room_ids:
        db.add(models.BookingRoom(booking_id=new_booking.id, room_id=room_id))
        
        # Add to inventory calendar
        current_date = booking_data.check_in
        while current_date < booking_data.check_out:
            db.add(models.InventoryCalendar(date=current_date, room_id=room_id, booking_id=new_booking.id))
            current_date += datetime.timedelta(days=1)
            
    db.commit()
    return {"status": "success", "booking_id": new_booking.id}

@app.post("/api/admin/rooms-status")
def get_rooms_status(req: schemas.DateRangeRequest, db: Session = Depends(get_db)):
    all_rooms = db.query(models.Room).all()
    overlapping_bookings = db.query(models.Booking).filter(
        models.Booking.status == models.BookingStatus.CONFIRMED,
        models.Booking.check_in < req.check_out,
        models.Booking.check_out > req.check_in
    ).all()
    
    overlapping_booking_ids = [b.id for b in overlapping_bookings]
    booked_room_ids = set()
    if overlapping_booking_ids:
        booked_rooms = db.query(models.BookingRoom).filter(models.BookingRoom.booking_id.in_(overlapping_booking_ids)).all()
        booked_room_ids = {br.room_id for br in booked_rooms}
        
    result = []
    for room in all_rooms:
        result.append({
            "id": room.id,
            "room_number": room.room_number,
            "type": room.type.value,
            "is_available": room.id not in booked_room_ids
        })
    return result

@app.post("/api/admin/bookings/{booking_id}/checkout")
def early_checkout(booking_id: int, db: Session = Depends(get_db)):
    booking = db.query(models.Booking).filter(models.Booking.id == booking_id).first()
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    
    # Subtract 1 minute to ensure it doesn't overlap with the current exact minute
    booking.check_out = datetime.datetime.utcnow() - datetime.timedelta(minutes=1)
    db.commit()
    return {"status": "success", "message": "Checked out successfully"}

@app.delete("/api/admin/bookings/{booking_id}")
def delete_booking(booking_id: int, db: Session = Depends(get_db)):
    booking = db.query(models.Booking).filter(models.Booking.id == booking_id).first()
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
        
    # Delete associated InventoryCalendar and BookingRoom records first
    db.query(models.InventoryCalendar).filter(models.InventoryCalendar.booking_id == booking_id).delete()
    db.query(models.BookingRoom).filter(models.BookingRoom.booking_id == booking_id).delete()
    
    # Delete the booking itself
    db.delete(booking)
    db.commit()
    return {"status": "success", "message": "Booking deleted successfully"}

@app.post("/api/chat")
def chat_with_assistant(req: schemas.ChatRequest):
    try:
        reply = get_assistant_response(req.history)
        return {"reply": reply}
    except Exception as e:
        print(f"Chat Endpoint Error: {e}")
        raise HTTPException(status_code=500, detail="Failed to get response from AI.")

