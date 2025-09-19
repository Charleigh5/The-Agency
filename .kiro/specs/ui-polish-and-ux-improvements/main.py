from .unified_rag_service import BFA_UnifiedRAGService
# Import other BFA services like database, llm, etc.
# from .database_service import BFA_DatabaseService
# from .llm_service import BFA_LLMService

class BFA:
    """
    The main Back-end for Agents (BFA) class that aggregates all
    the abstracted services available to the agents.
    
    This acts as a single, secure gateway for agents to interact
    with external resources.
    """
    def __init__(self):
        # self.db = BFA_DatabaseService()
        # self.llm = BFA_LLMService()
        self.knowledge = BFA_UnifiedRAGService()

# Singleton instance of the BFA
bfa_instance = BFA()