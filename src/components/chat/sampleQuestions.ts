import { FileText, Layers, Search, Workflow } from 'lucide-react'

// Based on the documents in the search index that have public access
// (Azure AI Search and Document Intelligence), so any signed-in user can get an answer.
export const sampleQuestions = [
  { icon: Search, text: 'How is vector search different from keyword matching in Azure AI Search?' },
  { icon: Workflow, text: 'How does a RAG application use Azure AI Search to answer a question?' },
  { icon: Layers, text: 'What is the difference between the Read and Layout models in Document Intelligence?' },
  { icon: FileText, text: 'How does Azure AI Document Intelligence process invoices?' },
]
