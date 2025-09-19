from ...apps.api.rag_services.ui_rag_service import UIRAGService

class BFA_UIRAGService:
    """
    BFA wrapper for the UI RAG Service.
    This exposes the RAG service to the agents in a controlled manner.
    """
    def __init__(self):
        self.rag_service = UIRAGService()

    async def query_ui_knowledge(self, question: str) -> str:
        """
        Allows an agent to ask a question about the UI Design System.
        """
        # Caching, logging, or security checks can be added here.
        context = await self.rag_service.query(question)
        return context