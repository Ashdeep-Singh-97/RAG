import 'dotenv/config';
import { RecursiveUrlLoader } from "@langchain/community/document_loaders/web/recursive_url";
import { QdrantVectorStore } from '@langchain/qdrant';
import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import { convert } from "html-to-text";

async function init() {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("Please set your GEMINI_API_KEY environment variable!");
  }

  // root website URL
  const url = "https://www.piyushgarg.dev/";

  // Recursive crawler loader
  const loader = new RecursiveUrlLoader(url, {
    maxDepth: 1,              // kitni depth tak links follow karna hai
    extractor: (html) => convert(html, { wordwrap: 130 })
  });

  let docs = await loader.load();
  console.log(`Loaded ${docs.length} raw documents`);

  // ⚡ filter out empty docs
  docs = docs.filter(d => d.pageContent && d.pageContent.trim().length > 0);
  console.log(`Filtered to ${docs.length} non-empty documents`);

  const embeddings = new GoogleGenerativeAIEmbeddings({
    model: 'models/gemini-embedding-001',
    apiKey: process.env.GEMINI_API_KEY
  });

  const vectorStore = await QdrantVectorStore.fromDocuments(docs, embeddings, {
    url: 'http://localhost:6333',
    collectionName: 'web-collection'
  });

  console.log('Indexing of website done with Gemini embeddings...');
}

init();
