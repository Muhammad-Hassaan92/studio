
import { Chatbot } from "@/components/advisory/chatbot";

export default function AdvisoryPage() {
  return (
    <div className="flex flex-col gap-8 h-full">
      <div className="animate-fade-in-up">
        <h1 className="text-3xl font-bold tracking-tight">AI Advisory Chatbot</h1>
        <p className="text-muted-foreground">
          Ask questions about farming in your local language, using text or voice.
        </p>
      </div>
      <div className="flex-1 min-h-0 animate-fade-in-up" style={{animationDelay: '0.2s'}}>
        <Chatbot />
      </div>
    </div>
  );
}
