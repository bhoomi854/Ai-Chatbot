
import api, { getApiError } from "./api";

export async function sendChatMessage(question) {
  try {
    const response = await api.post("/chat", {
      question: question
    });

    const answer = response.data?.answer;

    if (typeof answer !== "string" || !answer.trim()) {
      throw new Error("Invalid AI response received.");
    }

    return answer;

  } catch (error) {
    if (error.isAxiosError) {
      throw new Error(getApiError(error));
    }

    throw error;
  }
}
