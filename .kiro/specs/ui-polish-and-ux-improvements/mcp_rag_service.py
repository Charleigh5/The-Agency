from ...apps.api.rag_services.mcp_rag_service import MCPRAGService

class BFA_MCPRAGService:
    """
    BFA wrapper for the MCP RAG Service.
    This exposes the RAG service to the agents in a controlled manner.
    """
    def __init__(self):
        self.rag_service = MCPRAGService()

    async def query_mcp_knowledge(self, question: str) -> str:
        """
        Allows an agent to ask a question about the Model Context Protocol.
        """
        # Here you could add caching, logging, or security checks
        context = await self.rag_service.query(question)
        return context