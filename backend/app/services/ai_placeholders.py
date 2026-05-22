from abc import ABC, abstractmethod
from typing import List, Dict, Any
import logging

logger = logging.getLogger("shopsphere.services.ai")

# 1. Recommendation Interface
class AIRecommendationInterface(ABC):
    @abstractmethod
    def get_recommended_products(self, user_id: int, limit: int = 5) -> List[int]:
        """
        Returns a list of recommended product IDs based on user purchase history,
        browsing habits, or collaborative filtering.
        """
        pass

class MockRecommendationService(AIRecommendationInterface):
    def get_recommended_products(self, user_id: int, limit: int = 5) -> List[int]:
        logger.info(f"[AI PLACEHOLDER] Computing recommended products for user_id={user_id} using collaborative filtering.")
        # Returning dummy product IDs for Iteration 1
        return [1, 2, 3, 4, 5][:limit]


# 2. AI Chatbot / Product Assistant Interface
class AIAssistantInterface(ABC):
    @abstractmethod
    def ask_assistant(self, user_id: int, conversation_history: List[Dict[str, str]], query: str) -> Dict[str, Any]:
        """
        Submits a query to the LLM agent and receives a text response along with optional
        product recommendations or actions.
        """
        pass

class MockAssistantService(AIAssistantInterface):
    def ask_assistant(self, user_id: int, conversation_history: List[Dict[str, str]], query: str) -> Dict[str, Any]:
        logger.info(f"[AI PLACEHOLDER] Answering assistant prompt from user_id={user_id}: '{query}'")
        return {
            "response": f"Hi! I'm your ShopSphere AI helper. In Iteration 2, I will answer your questions about our products using LLM embeddings. You asked: '{query}'",
            "recommended_products": [1, 2],
            "confidence": 0.99
        }


# 3. Semantic Search / Vector Embedding Interface
class AISemanticSearchInterface(ABC):
    @abstractmethod
    def search_by_meaning(self, query: str, limit: int = 10) -> List[int]:
        """
        Generates query text embeddings, queries a Vector database (e.g. pgvector/Qdrant),
        and returns product IDs ordered by similarity score.
        """
        pass

class MockSemanticSearchService(AISemanticSearchInterface):
    def search_by_meaning(self, query: str, limit: int = 10) -> List[int]:
        logger.info(f"[AI PLACEHOLDER] Running vector embedding search for query: '{query}'")
        return [3, 4, 5][:limit]


# 4. Visual Search Interface
class AIVisualSearchInterface(ABC):
    @abstractmethod
    def search_by_image(self, image_bytes: bytes, limit: int = 10) -> List[int]:
        """
        Extracts features from an uploaded product picture using a CNN/Vision Transformer,
        queries the vector index, and returns matching product IDs.
        """
        pass

class MockVisualSearchService(AIVisualSearchInterface):
    def search_by_image(self, image_bytes: bytes, limit: int = 10) -> List[int]:
        logger.info(f"[AI PLACEHOLDER] Running visual CNN image search matching uploaded file bytes.")
        return [2, 4, 6][:limit]


# 5. Sentiment Analysis Interface
class AISentimentAnalysisInterface(ABC):
    @abstractmethod
    def analyze_review_sentiment(self, text: str) -> Dict[str, Any]:
        """
        Performs NLP classification on review comments to gauge polarity, sentiment scores, and flags.
        """
        pass

class MockSentimentAnalysisService(AISentimentAnalysisInterface):
    def analyze_review_sentiment(self, text: str) -> Dict[str, Any]:
        logger.info(f"[AI PLACEHOLDER] Analyzing text sentiment for: '{text}'")
        # Returning dummy sentiment breakdown
        return {
            "sentiment": "positive",
            "score": 0.88,
            "sentiment_summary": "User highly appreciates the premium look and feel of the product."
        }


# 6. Analytics Telemetry Engine Interface
class AIAnalyticsEngineInterface(ABC):
    @abstractmethod
    def log_user_action(self, user_id: int, action_type: str, item_id: int, metadata: Dict[str, Any]) -> None:
        """
        Logs fine-grained clickstream telemetry for future recommendation modeling and marketing.
        """
        pass

class MockAnalyticsEngine(AIAnalyticsEngineInterface):
    def log_user_action(self, user_id: int, action_type: str, item_id: int, metadata: Dict[str, Any]) -> None:
        logger.info(f"[AI TELEMETRY] Logged: user_id={user_id} - action={action_type} - item_id={item_id} - data={metadata}")
        pass
