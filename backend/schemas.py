from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
from models import RoomType, BookingType, BookingStatus

class RoomBase(BaseModel):
    room_number: str
    type: RoomType
    status: str

class RoomCreate(RoomBase):
    pass

class Room(RoomBase):
    id: int
    class Config:
        from_attributes = True

class BookingBase(BaseModel):
    customer_name: str
    contact: str
    check_in: datetime
    check_out: datetime
    total_paid: float
    extra_beds: int = 0
    type: BookingType = BookingType.ONLINE
    status: BookingStatus = BookingStatus.PENDING
    email: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    country: Optional[str] = None
    gst_number: Optional[str] = None
    special_requests: Optional[str] = None

class BookingCreate(BookingBase):
    room_ids: List[int]
    razorpay_payment_id: Optional[str] = None
    razorpay_order_id: Optional[str] = None
    razorpay_signature: Optional[str] = None

class BookingRoomSchema(BaseModel):
    room_id: int
    room: Room
    class Config:
        from_attributes = True

class Booking(BookingBase):
    id: int
    created_at: datetime
    rooms: List[BookingRoomSchema] = []
    class Config:
        from_attributes = True

class PaymentOrderRequest(BaseModel):
    amount: float
    currency: str = "INR"

class VerifyPaymentRequest(BaseModel):
    razorpay_order_id: str
    razorpay_payment_id: str
    razorpay_signature: str
    booking_details: BookingCreate

class AdminLogin(BaseModel):
    username: str
    password: str

class CheckAvailabilityRequest(BaseModel):
    room_type: str
    check_in: datetime
    check_out: datetime

class DateRangeRequest(BaseModel):
    check_in: datetime
    check_out: datetime

class ChatMessageItem(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    history: List[ChatMessageItem]
