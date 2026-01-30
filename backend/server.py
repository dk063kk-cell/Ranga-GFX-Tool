from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional
from datetime import datetime, timedelta
from bson import ObjectId
import bcrypt
import jwt

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT Configuration
SECRET_KEY = os.environ.get('JWT_SECRET_KEY', 'ranga-gfx-tool-secret-key-2025')
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_HOURS = 24

# Security
security = HTTPBearer()

# Create the main app
app = FastAPI(title="RANGA GFX TOOL API")
api_router = APIRouter(prefix="/api")

# ==================== Models ====================

class PyObjectId(ObjectId):
    @classmethod
    def __get_validators__(cls):
        yield cls.validate

    @classmethod
    def validate(cls, v):
        if not ObjectId.is_valid(v):
            raise ValueError("Invalid objectid")
        return ObjectId(v)

    @classmethod
    def __modify_schema__(cls, field_schema):
        field_schema.update(type="string")


class ConfigModel(BaseModel):
    id: Optional[str] = Field(None, alias="_id")
    name: str
    description: str
    tutorial_link: str
    download_link: str
    is_active: bool = True
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        populate_by_name = True
        json_encoders = {ObjectId: str}


class ConfigCreate(BaseModel):
    name: str
    description: str
    tutorial_link: str
    download_link: str
    is_active: bool = True


class ConfigUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    tutorial_link: Optional[str] = None
    download_link: Optional[str] = None
    is_active: Optional[bool] = None


class AppSettings(BaseModel):
    id: Optional[str] = Field(None, alias="_id")
    maintenance_mode: bool = False
    maintenance_message: str = "App under maintenance. Please wait for update."
    telegram_link: str = ""
    youtube_link: str = ""

    class Config:
        populate_by_name = True
        json_encoders = {ObjectId: str}


class AppSettingsUpdate(BaseModel):
    maintenance_mode: Optional[bool] = None
    maintenance_message: Optional[str] = None
    telegram_link: Optional[str] = None
    youtube_link: Optional[str] = None


class AdminLogin(BaseModel):
    email: EmailStr
    password: str


class AdminResponse(BaseModel):
    email: str
    token: str


class PushNotification(BaseModel):
    title: str
    message: str
    

class DeviceToken(BaseModel):
    token: str
    platform: str  # 'ios' or 'android'


# ==================== Helper Functions ====================

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')


def verify_password(plain_password: str, hashed_password: str) -> bool:
    return bcrypt.checkpw(plain_password.encode('utf-8'), hashed_password.encode('utf-8'))


def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(hours=ACCESS_TOKEN_EXPIRE_HOURS)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt


async def verify_admin_token(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            raise HTTPException(status_code=401, detail="Invalid authentication credentials")
        
        admin = await db.admin.find_one({"email": email})
        if admin is None:
            raise HTTPException(status_code=401, detail="Admin not found")
        
        return admin
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token has expired")
    except jwt.JWTError:
        raise HTTPException(status_code=401, detail="Could not validate credentials")


# ==================== Public Routes ====================

@api_router.get("/")
async def root():
    return {"message": "RANGA GFX TOOL API", "version": "1.0.0"}


@api_router.get("/configs", response_model=List[ConfigModel])
async def get_active_configs():
    """Get all active BGMI configs for users"""
    configs = await db.configs.find({"is_active": True}).sort("created_at", -1).to_list(1000)
    return [ConfigModel(**{**config, "_id": str(config["_id"])}) for config in configs]


@api_router.get("/settings", response_model=AppSettings)
async def get_app_settings():
    """Get app settings including maintenance mode and social links"""
    settings = await db.app_settings.find_one({})
    if not settings:
        # Create default settings if not exists
        default_settings = {
            "maintenance_mode": False,
            "maintenance_message": "App under maintenance. Please wait for update.",
            "telegram_link": "",
            "youtube_link": ""
        }
        result = await db.app_settings.insert_one(default_settings)
        settings = await db.app_settings.find_one({"_id": result.inserted_id})
    
    return AppSettings(**{**settings, "_id": str(settings["_id"])})


@api_router.post("/device-token")
async def register_device_token(device_token: DeviceToken):
    """Register device token for push notifications"""
    existing = await db.device_tokens.find_one({"token": device_token.token})
    if not existing:
        await db.device_tokens.insert_one({
            "token": device_token.token,
            "platform": device_token.platform,
            "created_at": datetime.utcnow()
        })
    return {"message": "Token registered successfully"}


# ==================== Admin Routes ====================

@api_router.post("/admin/login", response_model=AdminResponse)
async def admin_login(credentials: AdminLogin):
    """Admin login"""
    admin = await db.admin.find_one({"email": credentials.email})
    
    if not admin or not verify_password(credentials.password, admin["password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password"
        )
    
    access_token = create_access_token(data={"sub": admin["email"]})
    return AdminResponse(email=admin["email"], token=access_token)


@api_router.get("/admin/configs", response_model=List[ConfigModel])
async def get_all_configs_admin(admin=Depends(verify_admin_token)):
    """Get all configs (including inactive) for admin"""
    configs = await db.configs.find({}).sort("created_at", -1).to_list(1000)
    return [ConfigModel(**{**config, "_id": str(config["_id"])}) for config in configs]


@api_router.post("/admin/configs", response_model=ConfigModel)
async def create_config(config: ConfigCreate, admin=Depends(verify_admin_token)):
    """Create new BGMI config"""
    config_dict = config.model_dump()
    config_dict["created_at"] = datetime.utcnow()
    config_dict["updated_at"] = datetime.utcnow()
    
    result = await db.configs.insert_one(config_dict)
    created_config = await db.configs.find_one({"_id": result.inserted_id})
    
    return ConfigModel(**{**created_config, "_id": str(created_config["_id"])})


@api_router.put("/admin/configs/{config_id}", response_model=ConfigModel)
async def update_config(config_id: str, config: ConfigUpdate, admin=Depends(verify_admin_token)):
    """Update existing config"""
    if not ObjectId.is_valid(config_id):
        raise HTTPException(status_code=400, detail="Invalid config ID")
    
    update_data = {k: v for k, v in config.model_dump().items() if v is not None}
    if not update_data:
        raise HTTPException(status_code=400, detail="No fields to update")
    
    update_data["updated_at"] = datetime.utcnow()
    
    result = await db.configs.update_one(
        {"_id": ObjectId(config_id)},
        {"$set": update_data}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Config not found")
    
    updated_config = await db.configs.find_one({"_id": ObjectId(config_id)})
    return ConfigModel(**{**updated_config, "_id": str(updated_config["_id"])})


@api_router.delete("/admin/configs/{config_id}")
async def delete_config(config_id: str, admin=Depends(verify_admin_token)):
    """Delete config"""
    if not ObjectId.is_valid(config_id):
        raise HTTPException(status_code=400, detail="Invalid config ID")
    
    result = await db.configs.delete_one({"_id": ObjectId(config_id)})
    
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Config not found")
    
    return {"message": "Config deleted successfully"}


@api_router.put("/admin/settings", response_model=AppSettings)
async def update_settings(settings: AppSettingsUpdate, admin=Depends(verify_admin_token)):
    """Update app settings"""
    update_data = {k: v for k, v in settings.model_dump().items() if v is not None}
    
    if not update_data:
        raise HTTPException(status_code=400, detail="No fields to update")
    
    existing_settings = await db.app_settings.find_one({})
    
    if existing_settings:
        await db.app_settings.update_one(
            {"_id": existing_settings["_id"]},
            {"$set": update_data}
        )
        updated_settings = await db.app_settings.find_one({"_id": existing_settings["_id"]})
    else:
        result = await db.app_settings.insert_one(update_data)
        updated_settings = await db.app_settings.find_one({"_id": result.inserted_id})
    
    return AppSettings(**{**updated_settings, "_id": str(updated_settings["_id"])})


@api_router.post("/admin/notifications/send")
async def send_push_notification(notification: PushNotification, admin=Depends(verify_admin_token)):
    """Send push notification to all users"""
    # Get all device tokens
    tokens = await db.device_tokens.find({}).to_list(10000)
    
    if not tokens:
        return {"message": "No devices registered", "sent_count": 0}
    
    # Store notification in database for record
    await db.notifications.insert_one({
        "title": notification.title,
        "message": notification.message,
        "sent_at": datetime.utcnow(),
        "recipient_count": len(tokens)
    })
    
    # Note: Actual FCM sending will be implemented after Firebase setup
    # For now, we're just storing the notification
    
    return {
        "message": "Notification queued for sending",
        "sent_count": len(tokens),
        "title": notification.title
    }


# ==================== Startup Event ====================

@app.on_event("startup")
async def startup_db():
    """Initialize database with admin account and default settings"""
    # Create admin account if not exists
    admin = await db.admin.find_one({"email": "thinkytmr@gmail.com"})
    if not admin:
        hashed_password = hash_password("#123456789@")
        await db.admin.insert_one({
            "email": "thinkytmr@gmail.com",
            "password": hashed_password,
            "created_at": datetime.utcnow()
        })
        logger.info("Admin account created successfully")
    
    # Create default settings if not exists
    settings = await db.app_settings.find_one({})
    if not settings:
        await db.app_settings.insert_one({
            "maintenance_mode": False,
            "maintenance_message": "App under maintenance. Please wait for update.",
            "telegram_link": "",
            "youtube_link": "",
            "created_at": datetime.utcnow()
        })
        logger.info("Default settings created successfully")


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()


# Include router
app.include_router(api_router)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)
