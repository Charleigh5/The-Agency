from ...apps.api.rag_services.unified_rag_service import UnifiedRAGService

class BFA_UnifiedRAGService:
    """
    BFA wrapper for the Unified RAG Service.
    This exposes the combined knowledge pool to agents as a single tool.
    """
    def __init__(self):
        self.rag_service = UnifiedRAGService()

    async def query_knowledge_pool(self, question: str) -> str:
        """
        Allows an agent to ask a question to the entire knowledge pool,
        spanning all available RAG sources.
        """
        # Caching, logging, or security checks can be added here.
        context = await self.rag_service.query(question)
        return context