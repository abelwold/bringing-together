import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Home, Building2 } from "lucide-react"; // Or use your custom icons

const residences = [
  {
    id: 1,
    label: "Childhood Home",
    from: "1995",
    to: "2003",
    city: "Austin, TX",
    icon: <Home size={28} />,
  },
  {
    id: 2,
    label: "Family House",
    from: "2003",
    to: "2011",
    city: "Stratford, CT",
    icon: <Building2 size={28} />,
  },
  {
    id: 3,
    label: "Rented Apartment",
    from: "2011",
    to: "2020",
    city: "Chicago, IL",
    icon: <Building2 size={28} />,
  },
  {
    id: 4,
    label: "Present",
    from: "2020",
    to: "Present",
    city: "Warsaw, Poland",
    icon: <Home size={28} />,
  },
];

export default function ResidenceProgress() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const current = residences[currentIndex];

  return (
    <div className="w-full max-w-4xl mx-auto p-6">
      {/* Progress Bar */}
      <div className="flex justify-between items-center mb-10 relative">
        <div className="absolute top-1/2 left-0 w-full h-1 bg-gray-300 -z-10"></div>

        {residences.map((res, i) => (
          <div key={res.id} className="flex flex-col items-center relative z-10">
            <motion.div
              className={`w-10 h-10 rounded-full flex items-center justify-center ${
                i === currentIndex ? "bg-yellow-400" : "bg-gray-200"
              }`}
              whileHover={{ scale: 1.1 }}
              onClick={() => setCurrentIndex(i)}
            >
              {res.icon}
            </motion.div>
            <span className="text-xs mt-2">{res.label}</span>
          </div>
        ))}
      </div>

      {/* Animated Details */}
      <AnimatePresence mode="wait">
        <motion.div
          key={current.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.4 }}
          className="bg-white shadow rounded-lg p-6"
        >
          <h3 className="text-lg font-semibold mb-1">{current.label}</h3>
          <p className="text-sm text-gray-500 mb-1">
            {current.from} – {current.to}
          </p>
          <p className="text-sm">{current.city}</p>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
