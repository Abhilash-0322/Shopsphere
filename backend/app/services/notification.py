from abc import ABC, abstractmethod
import logging

logger = logging.getLogger("shopsphere.services.notification")

class NotificationServiceInterface(ABC):
    @abstractmethod
    def send_email(self, to_email: str, subject: str, body: str) -> bool:
        """
        Sends an email notification.
        """
        pass

    @abstractmethod
    def send_sms(self, to_phone: str, message: str) -> bool:
        """
        Sends an SMS notification.
        """
        pass

class MockNotificationService(NotificationServiceInterface):
    def send_email(self, to_email: str, subject: str, body: str) -> bool:
        logger.info(f"[NOTIFICATION - EMAIL] Sending to {to_email}")
        logger.info(f"Subject: {subject}")
        logger.info(f"Body: {body}")
        # Always return success in mock
        return True

    def send_sms(self, to_phone: str, message: str) -> bool:
        logger.info(f"[NOTIFICATION - SMS] Sending to {to_phone}")
        logger.info(f"Message: {message}")
        # Always return success in mock
        return True
