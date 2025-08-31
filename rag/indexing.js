import 'dotenv/config';
import { PDFLoader } from '@langchain/community/document_loaders/fs/pdf';
import { QdrantVectorStore } from '@langchain/qdrant';
import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";

async function init() {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("Please set your GEMINI_API_KEY environment variable!");
  }

  const pdfFilePath = './rag/CV.pdf';
  const loader = new PDFLoader(pdfFilePath);
  const docs = await loader.load();

  const embeddings = new GoogleGenerativeAIEmbeddings({
    model: 'models/gemini-embedding-001',
    apiKey: process.env.GEMINI_API_KEY
  });

  const vectorStore = await QdrantVectorStore.fromDocuments(docs, embeddings, {
    url: 'http://localhost:6333',
    collectionName: 'chaicode-collection'
  });

  console.log('Indexing of documents done with Gemini embeddings...');
}

init();
