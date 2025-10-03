
import React from "react";
import { motion } from "framer-motion";
import { AppHeader } from "@/components/home/AppHeader";
import { ActionButtons } from "@/components/home/ActionButtons";
import { AppIntro } from "@/components/home/AppIntro";

export default function Index() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#e6f7f8] via-white to-[#f0f9ff] overflow-x-hidden">
      <div className="container mx-auto px-4 py-8 max-w-4xl min-h-screen flex flex-col items-center justify-center">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center w-full"
        >
          <AppHeader />
          <AppIntro />
          <ActionButtons />
        </motion.div>
      </div>
    </div>
  );
}
