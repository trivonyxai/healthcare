from fastapi import FastAPI, APIRouter, HTTPException, Depends, status, Request, Header
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional, Dict
import uuid
from datetime import datetime, timezone, timedelta
import jwt
from passlib.context import CryptContext
from emergentintegrations.payments.stripe.checkout import StripeCheckout, CheckoutSessionResponse, CheckoutStatusResponse, CheckoutSessionRequest

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
JWT_SECRET = os.environ.get('JWT_SECRET', 'sanjeevini_healthcare_secret_key_2026')
JWT_ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_HOURS = 24 * 7

class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: EmailStr
    name: str
    phone: str
    role: str = "user"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    name: str
    phone: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str
    user: User

class Service(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    description: str
    short_desc: str
    features: List[str]
    price_range: str
    image_url: str
    category: str
    available_247: bool = True

class Booking(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    service_id: str
    name: str
    phone: str
    email: EmailStr
    address: str
    city: str
    preferred_date: str
    preferred_time: str
    special_requirements: Optional[str] = ""
    status: str = "pending"
    payment_status: str = "pending"
    payment_amount: float = 0.0
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class BookingCreate(BaseModel):
    service_id: str
    name: str
    phone: str
    email: EmailStr
    address: str
    city: str
    preferred_date: str
    preferred_time: str
    special_requirements: Optional[str] = ""

class BookingUpdate(BaseModel):
    status: Optional[str] = None
    payment_status: Optional[str] = None

class PaymentTransaction(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    session_id: str
    booking_id: str
    user_id: str
    amount: float
    currency: str
    status: str
    payment_status: str
    metadata: Optional[Dict] = {}
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class CheckoutRequest(BaseModel):
    booking_id: str
    origin_url: str

def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def create_access_token(data: dict) -> str:
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(hours=ACCESS_TOKEN_EXPIRE_HOURS)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, JWT_SECRET, algorithm=JWT_ALGORITHM)

async def get_current_user(authorization: Optional[str] = Header(None)) -> User:
    if not authorization:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    try:
        token = authorization.replace("Bearer ", "")
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        email = payload.get("sub")
        if not email:
            raise HTTPException(status_code=401, detail="Invalid token")
        
        user_doc = await db.users.find_one({"email": email}, {"_id": 0})
        if not user_doc:
            raise HTTPException(status_code=401, detail="User not found")
        
        if isinstance(user_doc.get('created_at'), str):
            user_doc['created_at'] = datetime.fromisoformat(user_doc['created_at'])
        
        return User(**user_doc)
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except Exception as e:
        raise HTTPException(status_code=401, detail="Invalid token")

PRICE_PACKAGES = {
    "basic": 500.0,
    "standard": 1000.0,
    "premium": 2000.0
}

@api_router.post("/auth/register", response_model=Token)
async def register(user_data: UserCreate):
    existing = await db.users.find_one({"email": user_data.email}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    hashed_pwd = hash_password(user_data.password)
    user = User(
        email=user_data.email,
        name=user_data.name,
        phone=user_data.phone
    )
    
    user_dict = user.model_dump()
    user_dict['created_at'] = user_dict['created_at'].isoformat()
    user_dict['password'] = hashed_pwd
    
    await db.users.insert_one(user_dict)
    
    token = create_access_token({"sub": user.email})
    return Token(access_token=token, token_type="bearer", user=user)

@api_router.post("/auth/login", response_model=Token)
async def login(credentials: UserLogin):
    user_doc = await db.users.find_one({"email": credentials.email}, {"_id": 0})
    if not user_doc:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    if not verify_password(credentials.password, user_doc['password']):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    if isinstance(user_doc.get('created_at'), str):
        user_doc['created_at'] = datetime.fromisoformat(user_doc['created_at'])
    
    user = User(**user_doc)
    token = create_access_token({"sub": user.email})
    return Token(access_token=token, token_type="bearer", user=user)

@api_router.get("/auth/me", response_model=User)
async def get_me(current_user: User = Depends(get_current_user)):
    return current_user

@api_router.get("/services", response_model=List[Service])
async def get_services():
    services = await db.services.find({}, {"_id": 0}).to_list(100)
    return services

@api_router.get("/services/{service_id}", response_model=Service)
async def get_service(service_id: str):
    service = await db.services.find_one({"id": service_id}, {"_id": 0})
    if not service:
        raise HTTPException(status_code=404, detail="Service not found")
    return service

@api_router.post("/bookings", response_model=Booking)
async def create_booking(booking_data: BookingCreate, current_user: User = Depends(get_current_user)):
    service = await db.services.find_one({"id": booking_data.service_id}, {"_id": 0})
    if not service:
        raise HTTPException(status_code=404, detail="Service not found")
    
    booking = Booking(
        user_id=current_user.id,
        service_id=booking_data.service_id,
        name=booking_data.name,
        phone=booking_data.phone,
        email=booking_data.email,
        address=booking_data.address,
        city=booking_data.city,
        preferred_date=booking_data.preferred_date,
        preferred_time=booking_data.preferred_time,
        special_requirements=booking_data.special_requirements,
        payment_amount=PRICE_PACKAGES["standard"]
    )
    
    booking_dict = booking.model_dump()
    booking_dict['created_at'] = booking_dict['created_at'].isoformat()
    
    await db.bookings.insert_one(booking_dict)
    return booking

@api_router.get("/bookings", response_model=List[Booking])
async def get_bookings(current_user: User = Depends(get_current_user)):
    if current_user.role == "admin":
        bookings = await db.bookings.find({}, {"_id": 0}).to_list(1000)
    else:
        bookings = await db.bookings.find({"user_id": current_user.id}, {"_id": 0}).to_list(1000)
    
    for booking in bookings:
        if isinstance(booking.get('created_at'), str):
            booking['created_at'] = datetime.fromisoformat(booking['created_at'])
    
    return bookings

@api_router.get("/bookings/{booking_id}", response_model=Booking)
async def get_booking(booking_id: str, current_user: User = Depends(get_current_user)):
    booking = await db.bookings.find_one({"id": booking_id}, {"_id": 0})
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    
    if current_user.role != "admin" and booking['user_id'] != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    if isinstance(booking.get('created_at'), str):
        booking['created_at'] = datetime.fromisoformat(booking['created_at'])
    
    return Booking(**booking)

@api_router.patch("/bookings/{booking_id}", response_model=Booking)
async def update_booking(booking_id: str, update_data: BookingUpdate, current_user: User = Depends(get_current_user)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    booking = await db.bookings.find_one({"id": booking_id}, {"_id": 0})
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    
    update_dict = {k: v for k, v in update_data.model_dump().items() if v is not None}
    if update_dict:
        await db.bookings.update_one({"id": booking_id}, {"$set": update_dict})
        booking.update(update_dict)
    
    if isinstance(booking.get('created_at'), str):
        booking['created_at'] = datetime.fromisoformat(booking['created_at'])
    
    return Booking(**booking)

@api_router.post("/payments/checkout", response_model=CheckoutSessionResponse)
async def create_checkout_session(checkout_req: CheckoutRequest, current_user: User = Depends(get_current_user)):
    booking = await db.bookings.find_one({"id": checkout_req.booking_id}, {"_id": 0})
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    
    if booking['user_id'] != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    amount = booking['payment_amount']
    
    stripe_key = os.environ.get('STRIPE_API_KEY')
    webhook_url = f"{checkout_req.origin_url}/api/webhook/stripe"
    stripe_checkout = StripeCheckout(api_key=stripe_key, webhook_url=webhook_url)
    
    success_url = f"{checkout_req.origin_url}/payment/success?session_id={{CHECKOUT_SESSION_ID}}"
    cancel_url = f"{checkout_req.origin_url}/payment/cancel"
    
    checkout_request = CheckoutSessionRequest(
        amount=amount,
        currency="usd",
        success_url=success_url,
        cancel_url=cancel_url,
        metadata={
            "booking_id": checkout_req.booking_id,
            "user_id": current_user.id,
            "service_type": "healthcare"
        }
    )
    
    session = await stripe_checkout.create_checkout_session(checkout_request)
    
    payment_transaction = PaymentTransaction(
        session_id=session.session_id,
        booking_id=checkout_req.booking_id,
        user_id=current_user.id,
        amount=amount,
        currency="usd",
        status="initiated",
        payment_status="pending",
        metadata=checkout_request.metadata
    )
    
    txn_dict = payment_transaction.model_dump()
    txn_dict['created_at'] = txn_dict['created_at'].isoformat()
    txn_dict['updated_at'] = txn_dict['updated_at'].isoformat()
    
    await db.payment_transactions.insert_one(txn_dict)
    
    return session

@api_router.get("/payments/status/{session_id}", response_model=CheckoutStatusResponse)
async def get_payment_status(session_id: str, current_user: User = Depends(get_current_user)):
    stripe_key = os.environ.get('STRIPE_API_KEY')
    stripe_checkout = StripeCheckout(api_key=stripe_key, webhook_url="")
    
    status_response = await stripe_checkout.get_checkout_status(session_id)
    
    existing_txn = await db.payment_transactions.find_one({"session_id": session_id}, {"_id": 0})
    if existing_txn:
        if existing_txn.get('payment_status') != 'paid' and status_response.payment_status == 'paid':
            await db.payment_transactions.update_one(
                {"session_id": session_id},
                {"$set": {
                    "status": status_response.status,
                    "payment_status": status_response.payment_status,
                    "updated_at": datetime.now(timezone.utc).isoformat()
                }}
            )
            
            await db.bookings.update_one(
                {"id": existing_txn['booking_id']},
                {"$set": {"payment_status": "paid", "status": "confirmed"}}
            )
    
    return status_response

@api_router.post("/webhook/stripe")
async def stripe_webhook(request: Request):
    body = await request.body()
    signature = request.headers.get("Stripe-Signature")
    
    stripe_key = os.environ.get('STRIPE_API_KEY')
    stripe_checkout = StripeCheckout(api_key=stripe_key, webhook_url="")
    
    try:
        webhook_response = await stripe_checkout.handle_webhook(body, signature)
        
        if webhook_response.payment_status == "paid":
            existing_txn = await db.payment_transactions.find_one(
                {"session_id": webhook_response.session_id}, 
                {"_id": 0}
            )
            
            if existing_txn and existing_txn.get('payment_status') != 'paid':
                await db.payment_transactions.update_one(
                    {"session_id": webhook_response.session_id},
                    {"$set": {
                        "status": webhook_response.event_type,
                        "payment_status": webhook_response.payment_status,
                        "updated_at": datetime.now(timezone.utc).isoformat()
                    }}
                )
                
                await db.bookings.update_one(
                    {"id": existing_txn['booking_id']},
                    {"$set": {"payment_status": "paid", "status": "confirmed"}}
                )
        
        return {"status": "success"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@api_router.get("/admin/stats")
async def get_admin_stats(current_user: User = Depends(get_current_user)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    total_bookings = await db.bookings.count_documents({})
    pending_bookings = await db.bookings.count_documents({"status": "pending"})
    confirmed_bookings = await db.bookings.count_documents({"status": "confirmed"})
    total_users = await db.users.count_documents({"role": "user"})
    
    return {
        "total_bookings": total_bookings,
        "pending_bookings": pending_bookings,
        "confirmed_bookings": confirmed_bookings,
        "total_users": total_users
    }

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()

@app.on_event("startup")
async def startup_seed_data():
    services_count = await db.services.count_documents({})
    
    if services_count == 0:
        services_data = [
            {
                "id": str(uuid.uuid4()),
                "name": "Patient Care Taker",
                "short_desc": "24 Hrs Services At Your Home With Experienced and Trusted, Male/Female Caretakers",
                "description": "We provide professional patient care services with experienced and trusted caretakers available 24/7 at your home. Our team ensures comfort, safety, and quality care for your loved ones.",
                "features": ["24/7 Availability", "Experienced Caretakers", "Male/Female Options", "Home Service", "Medical Support"],
                "price_range": "$500 - $2000/month",
                "image_url": "https://images.pexels.com/photos/7345459/pexels-photo-7345459.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
                "category": "Patient Care",
                "available_247": True
            },
            {
                "id": str(uuid.uuid4()),
                "name": "Pregnancy Care",
                "short_desc": "Caring, professional support throughout your pregnancy journey from your first visit to delivery and beyond",
                "description": "Comprehensive care for expecting mothers with professional support from conception through delivery and postpartum care. Our experienced team provides compassionate care throughout your pregnancy journey.",
                "features": ["Pre-natal Care", "Post-natal Support", "24/7 Support", "Professional Guidance", "Home Visits"],
                "price_range": "$800 - $2500/month",
                "image_url": "https://images.pexels.com/photos/7155198/pexels-photo-7155198.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
                "category": "Maternity Care",
                "available_247": True
            },
            {
                "id": str(uuid.uuid4()),
                "name": "Baby Care Taker",
                "short_desc": "Experienced and well-trained caregivers for your little ones",
                "description": "Professional baby care services with experienced and certified caregivers who provide loving attention and expert care for your newborns and infants.",
                "features": ["Newborn Care", "Feeding Support", "Sleep Training", "Development Monitoring", "Emergency Care"],
                "price_range": "$600 - $1800/month",
                "image_url": "https://images.unsplash.com/photo-1770872938224-8e88ab44fe66?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1NDh8MHwxfHNlYXJjaHwzfHxuZXdib3JuJTIwYmFieSUyMGNhcmUlMjBtb3RoZXJ8ZW58MHx8fHwxNzc0MjQ0MTQ3fDA&ixlib=rb-4.1.0&q=85",
                "category": "Child Care",
                "available_247": True
            },
            {
                "id": str(uuid.uuid4()),
                "name": "Senior Citizen Nursing",
                "short_desc": "Compassionate, professional medical care at home, ensuring safety, dignity, comfort, medication support, and daily assistance",
                "description": "Specialized nursing care for elderly individuals providing compassionate support, medication management, and assistance with daily activities in the comfort of their homes.",
                "features": ["Medical Care", "Medication Management", "Daily Assistance", "Health Monitoring", "Companionship"],
                "price_range": "$700 - $2200/month",
                "image_url": "https://images.unsplash.com/photo-1758691462321-9b6c98c40f7e?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA0MTJ8MHwxfHNlYXJjaHwxfHxkb2N0b3IlMjB2aXNpdCUyMGhvbWUlMjBjb25zdWx0YXRpb258ZW58MHx8fHwxNzc0MjQ0MTQ4fDA&ixlib=rb-4.1.0&q=85",
                "category": "Elderly Care",
                "available_247": True
            },
            {
                "id": str(uuid.uuid4()),
                "name": "Tracheostomy Care",
                "short_desc": "Round-the-clock B.Sc Nursing care for specialized medical needs",
                "description": "Expert tracheostomy care with qualified B.Sc nurses providing specialized medical attention and monitoring for patients requiring respiratory support.",
                "features": ["Specialized Care", "B.Sc Nurses", "24/7 Monitoring", "Emergency Response", "Medical Equipment Support"],
                "price_range": "$1500 - $3500/month",
                "image_url": "https://images.pexels.com/photos/6753269/pexels-photo-6753269.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
                "category": "Specialized Care",
                "available_247": True
            },
            {
                "id": str(uuid.uuid4()),
                "name": "Complete Bed Rest Care",
                "short_desc": "Both male and female nursing services for better patient care",
                "description": "Comprehensive bed rest care with professional nursing services ensuring patient comfort, hygiene, and medical support for those requiring extended bed rest.",
                "features": ["Complete Care", "Hygiene Support", "Turning & Positioning", "Medication Administration", "Nutrition Support"],
                "price_range": "$800 - $2400/month",
                "image_url": "https://images.unsplash.com/photo-1708461859488-2a0c081ff826?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NTYxODh8MHwxfHNlYXJjaHwxfHxudXJzZSUyMGNhcmluZyUyMGZvciUyMHBhdGllbnQlMjBpbiUyMGJlZCUyMGhvbWUlMjBtZWRpY2FsfGVufDB8fHx8MTc3NDI0NDE2MHww&ixlib=rb-4.1.0&q=85",
                "category": "Patient Care",
                "available_247": True
            },
            {
                "id": str(uuid.uuid4()),
                "name": "Mental Health & Patient Safety",
                "short_desc": "Focus on safety, coping, and behavioral management for psychiatric care",
                "description": "Professional mental health support focusing on patient safety, emotional well-being, and behavioral management with trained psychiatric care specialists.",
                "features": ["Psychiatric Support", "Safety Monitoring", "Behavioral Management", "Emotional Care", "Crisis Intervention"],
                "price_range": "$900 - $2800/month",
                "image_url": "https://images.pexels.com/photos/3958468/pexels-photo-3958468.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
                "category": "Mental Health",
                "available_247": True
            },
            {
                "id": str(uuid.uuid4()),
                "name": "Doctor at Home",
                "short_desc": "Get quality medical attention without stepping out. Our experienced doctors deliver compassionate care right at your doorstep",
                "description": "Professional medical consultations and examinations in the comfort of your home with experienced doctors providing comprehensive healthcare services.",
                "features": ["Home Visits", "Medical Consultation", "Prescription Services", "Follow-up Care", "Emergency Support"],
                "price_range": "$100 - $300/visit",
                "image_url": "https://images.pexels.com/photos/7653119/pexels-photo-7653119.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
                "category": "Medical Services",
                "available_247": True
            },
            {
                "id": str(uuid.uuid4()),
                "name": "Home Physiotherapy",
                "short_desc": "Professional physiotherapy services at your doorstep for better recovery",
                "description": "Expert physiotherapy services at home helping patients recover from injuries, surgeries, or chronic conditions with personalized treatment plans.",
                "features": ["Personalized Plans", "Post-Surgery Recovery", "Pain Management", "Mobility Improvement", "Regular Monitoring"],
                "price_range": "$50 - $150/session",
                "image_url": "https://images.unsplash.com/photo-1650044252595-cacd425982ff?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NjZ8MHwxfHNlYXJjaHwzfHxwaHlzaW90aGVyYXB5JTIwc2Vzc2lvbiUyMGhvbWV8ZW58MHx8fHwxNzc0MjQ0MTQ2fDA&ixlib=rb-4.1.0&q=85",
                "category": "Therapy Services",
                "available_247": False
            },
            {
                "id": str(uuid.uuid4()),
                "name": "House Maid Services",
                "short_desc": "Professional & Hardworking Maid/Servant. Honest & Well Mannered. 100% Verified & Background checked",
                "description": "Reliable housemaid services providing assistance with household chores, cleaning, and daily home maintenance with verified and trustworthy staff.",
                "features": ["Verified Staff", "Cleaning Services", "Cooking Support", "Laundry", "Flexible Hours"],
                "price_range": "$300 - $800/month",
                "image_url": "https://images.unsplash.com/photo-1758273705601-50b1b61f7e6c?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjY2NzN8MHwxfHNlYXJjaHwxfHxob3VzZSUyMG1haWQlMjBjbGVhbmluZyUyMGxpdmluZyUyMHJvb218ZW58MHx8fHwxNzc0MjQ0MTYyfDA&ixlib=rb-4.1.0&q=85",
                "category": "Domestic Help",
                "available_247": False
            },
            {
                "id": str(uuid.uuid4()),
                "name": "Couple Home Care",
                "short_desc": "Reliable & Hygienic Domestic Help including Hygiene Cooking, Floor Cleaning, Domestic Help, Security/Watchman",
                "description": "Comprehensive home care services for couples including housekeeping, cooking, and general assistance providing comfort and support in daily living.",
                "features": ["Housekeeping", "Cooking Services", "Grocery Shopping", "Companionship", "Flexible Schedule"],
                "price_range": "$400 - $1000/month",
                "image_url": "https://images.unsplash.com/photo-1758686253677-d3af6c15186e?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjAzNzl8MHwxfHNlYXJjaHwxfHxlbGRlcmx5JTIwY291cGxlJTIwc2l0dGluZyUyMHRvZ2V0aGVyJTIwaGFwcHklMjBob21lfGVufDB8fHx8MTc3NDI0NDE2Mnww&ixlib=rb-4.1.0&q=85",
                "category": "Domestic Services",
                "available_247": False
            }
        ]
        
        await db.services.insert_many(services_data)
        logger.info("Seeded services data")
    
    admin_exists = await db.users.find_one({"email": "admin@sanjeevini.com"}, {"_id": 0})
    if not admin_exists:
        admin_user = {
            "id": str(uuid.uuid4()),
            "email": "admin@sanjeevini.com",
            "password": hash_password("admin123"),
            "name": "Admin",
            "phone": "9502969469",
            "role": "admin",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        await db.users.insert_one(admin_user)
        logger.info("Created admin user")
