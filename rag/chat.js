import 'dotenv/config';
import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import { QdrantVectorStore } from "@langchain/qdrant";
import { OpenAI } from 'openai';

async function run() {
    const embeddings = new GoogleGenerativeAIEmbeddings({
        model: "models/gemini-embedding-001",
        apiKey: process.env.GEMINI_API_KEY,
    });

    const vectorStore = await QdrantVectorStore.fromExistingCollection(embeddings, {
        url: "http://localhost:6333",
        collectionName: "web-collection",
    });

    const useQuery = "Who is piyush ?"

    const retriever = vectorStore.asRetriever({ k: 3 });
    const relevantChunk = await retriever.invoke(useQuery);

    const SYSTEM_PROMPT = `
    You are an AI assistant who helps resolving user query based on
    the context available to you from a PDF file with the content and
    page number. Only answer based on the available context from file only.
    ${JSON.stringify(relevantChunk)} `;
    
    const client = new OpenAI({
        apiKey: process.env.GEMINI_API_KEY,
        baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/"
    });

    const response = await client.chat.completions.create({
        model: 'gemini-2.0-flash',
        messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            { role: 'user', content: useQuery }
        ]
    })
    console.log(`> ${response.choices[0].message.content})`)
}

run();
