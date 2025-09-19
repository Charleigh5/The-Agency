import logging
import chromadb
from langchain.text_splitter import RecursiveCharacterTextSplitter
from langchain_community.document_loaders import UnstructuredFileLoader
from langchain_community.embeddings import HuggingFaceEmbeddings

# Path to the UI design system knowledge source file.
UI_KNOWLEDGE_FILE = "c:/Users/cweir/Documents/GitHub/The-Agency/.kiro/specs/ui-polish-and-ux-improvements/design.md"

class UIRAGService:
    """
    A Retrieval-Augmented Generation service specialized for the 
    UI/UX Design System documentation.

    This service ingests the design.md file, chunks it,
    creates vector embeddings, and stores them in a ChromaDB vector store.
    It provides a query method to find relevant context for a given question
    about UI components, themes, or design patterns.
    """
    def __init__(self):
        logging.info("Initializing UI RAG Service...")
        self.collection_name = "ui_knowledge"
        
        # Use the same embedding model for consistency
        self.embedding_model = HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")

        self.chroma_client = chromadb.Client() # In-memory client

        try:
            logging.info(f"Loading and processing knowledge from: {UI_KNOWLEDGE_FILE}")
            loader = UnstructuredFileLoader(UI_KNOWLEDGE_FILE, mode="single")
            documents = loader.load()

            text_splitter = RecursiveCharacterTextSplitter(chunk_size=1000, chunk_overlap=150)
            chunks = text_splitter.split_documents(documents)
            
            chunk_texts = [chunk.page_content for chunk in chunks]
            embeddings = self.embedding_model.embed_documents(chunk_texts)
            
            self.collection = self.chroma_client.get_or_create_collection(name=self.collection_name)
            self.collection.add(
                embeddings=embeddings,
                documents=chunk_texts,
                ids=[str(i) for i in range(len(chunk_texts))]
            )
            logging.info(f"UI RAG Service Initialized. Loaded {len(chunk_texts)} document chunks.")
        except Exception as e:
            logging.error(f"Failed to initialize UIRAGService: {e}")
            raise

    async def query(self, question: str, top_k: int = 3) -> str:
        logging.info(f"Querying UI RAG service with: '{question}'")
        query_embedding = self.embedding_model.embed_query(question)
        
        results = self.collection.query(
            query_embeddings=[query_embedding],
            n_results=top_k
        )
        
        context_chunks = results['documents'][0] if results['documents'] else []
        
        if not context_chunks:
            return f"No relevant context found in the UI knowledge base for the query: '{question}'"
            
        context = "\n\n---\n\n".join(context_chunks)
        logging.info(f"Found {len(context_chunks)} relevant chunks for the UI query.")
        
        return context