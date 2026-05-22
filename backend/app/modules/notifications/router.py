from fastapi import APIRouter, Depends, status, HTTPException
from pydantic import BaseModel, EmailStr
from backend.app.services.notification import MockNotificationService
from backend.app.services.auth import AuthService
from backend.app.models.user import User

router = APIRouter()

class EmailNotificationPayload(BaseModel):
    to_email: EmailStr
    subject: str
    body: str

class SMSNotificationPayload(BaseModel):
    to_phone: str
    message: str

@router.post("/email", status_code=status.HTTP_200_OK)
def send_email_notification(
    payload: EmailNotificationPayload,
    current_user: User = Depends(AuthService.get_current_user)
):
    service = MockNotificationService()
    success = service.send_email(
        to_email=payload.to_email,
        subject=payload.subject,
        body=payload.body
    )
    if not success:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to dispatch mock email."
        )
    return {"success": True, "message": "Mock email dispatch completed."}

@router.post("/sms", status_code=status.HTTP_200_OK)
def send_sms_notification(
    payload: SMSNotificationPayload,
    current_user: User = Depends(AuthService.get_current_user)
):
    service = MockNotificationService()
    success = service.send_sms(
        to_phone=payload.to_phone,
        message=payload.message
    )
    if not success:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to dispatch mock SMS."
        )
    return {"success": True, "message": "Mock SMS dispatch completed."}
