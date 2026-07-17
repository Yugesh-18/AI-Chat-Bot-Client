import { useState } from "react";
import Hero from "./components/Hero.jsx";
import ChatWindow from "./components/ChatWindow.jsx";

export default function App() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Hero onOpen={() => setIsOpen(true)} isOpen={isOpen} />
      <ChatWindow isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </>
  );
}
