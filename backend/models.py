from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Enum
from sqlalchemy.orm import relationship
import enum
from datetime import datetime
from database import Base

class RoomType(enum.Enum):
    AC = "AC"
    NON_AC = "NON_AC"

class BookingType(enum.Enum):
    ONLINE = "Online"
    OFFLINE = "Offline"

class BookingStatus(enum.Enum):
    CONFIRMED = "Confirmed"
    PENDING = "Pending"
    CANCELLED = "Cancelled"

class Room(Base):
    __tablename__ = "rooms"

    id = Column(Integer, primary_key=True, index=True)
    room_number = Column(String(50), unique=True, index=True)
    type = Column(Enum(RoomType), index=True)
    status = Column(String(50), default="Available")

class Booking(Base):
    __tablename__ = "bookings"

    id = Column(Integer, primary_key=True, index=True)
    customer_name = Column(String(100))
    contact = Column(String(20))
    type = Column(Enum(BookingType))
    check_in = Column(DateTime)
    check_out = Column(DateTime)
    total_paid = Column(Float)
    extra_beds = Column(Integer, default=0)
    status = Column(Enum(BookingStatus), default=BookingStatus.CONFIRMED)
    razorpay_order_id = Column(String(100), nullable=True)
    razorpay_payment_id = Column(String(100), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    email = Column(String(100), nullable=True)
    address = Column(String(200), nullable=True)
    city = Column(String(50), nullable=True)
    state = Column(String(50), nullable=True)
    country = Column(String(50), nullable=True)
    gst_number = Column(String(50), nullable=True)
    special_requests = Column(String(500), nullable=True)

    rooms = relationship("BookingRoom", back_populates="booking")

class BookingRoom(Base):
    __tablename__ = "booking_rooms"
    id = Column(Integer, primary_key=True, index=True)
    booking_id = Column(Integer, ForeignKey("bookings.id"))
    room_id = Column(Integer, ForeignKey("rooms.id"))

    booking = relationship("Booking", back_populates="rooms")
    room = relationship("Room")

class InventoryCalendar(Base):
    __tablename__ = "inventory_calendar"

    id = Column(Integer, primary_key=True, index=True)
    date = Column(DateTime, index=True)
    room_id = Column(Integer, ForeignKey("rooms.id"))
    booking_id = Column(Integer, ForeignKey("bookings.id"))
