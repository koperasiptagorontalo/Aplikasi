export interface ChatHistoryItem {
  role: string;
  parts: { text: string }[];
}

export const getFinancialAdvice = async (
  history: ChatHistoryItem[],
  memberName: string
): Promise<string> => {
  const response = await fetch("/api/chat", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ history, memberName }),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      typeof data?.error === "string" && data.error
        ? data.error
        : "Terjadi gangguan pada koneksi AI. Silakan coba lagi nanti."
    );
  }

  return (
    typeof data?.text === "string" && data.text
      ? data.text
      : "Maaf, saya tidak dapat memberikan jawaban saat ini."
  );
};
