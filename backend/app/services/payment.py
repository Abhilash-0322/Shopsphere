from abc import ABC, abstractmethod
import uuid
import logging

logger = logging.getLogger("shopsphere.services.payment")

class PaymentGatewayInterface(ABC):
    @abstractmethod
    def process_payment(self, order_id: int, amount: float) -> dict:
        """
        Processes an active order payment.
        Returns a dict containing transaction details (success, payment_id, gateway_response).
        """
        pass

    @abstractmethod
    def refund_payment(self, payment_id: str, amount: float) -> dict:
        """
        Refunds a completed payment using a unique gateway payment ID.
        """
        pass

class MockPaymentService(PaymentGatewayInterface):
    def process_payment(self, order_id: int, amount: float) -> dict:
        logger.info(f"[PAYMENT] Initiating mock payment for order_id: {order_id}, amount: ${amount}")
        
        # In a real system, we would call Stripe or Razorpay endpoints.
        # We mock a successful payment authorization.
        mock_payment_id = f"pay_{uuid.uuid4().hex[:12]}"
        
        return {
            "success": True,
            "payment_id": mock_payment_id,
            "message": "Payment authorized and settled successfully via MockGateway.",
            "amount": amount,
            "gateway": "MockPaymentProvider"
        }

    def refund_payment(self, payment_id: str, amount: float) -> dict:
        logger.info(f"[PAYMENT] Initiating mock refund for payment_id: {payment_id}, amount: ${amount}")
        
        return {
            "success": True,
            "refund_id": f"ref_{uuid.uuid4().hex[:12]}",
            "message": "Refund processed successfully.",
            "payment_id": payment_id
        }
