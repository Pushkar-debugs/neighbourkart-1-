import React from 'react';
import { motion } from 'framer-motion';

const icons = ['🚲','🧰','📚','💻','🪴','📷','🧰','📦','🛍️','📦'];

export default function FloatingIcons(){
  return (
    <div className="nk-floating-icons" aria-hidden>
      {icons.map((ic, i) => (
        <motion.span
          className={`nk-fi nk-fi-${i}`}
          key={i}
          initial={{ opacity: 0.06, scale: 0.9 }}
          animate={{ y: [0, -18, 0], x: [0, 6, -6, 0], rotate: [0, 2, -2, 0] }}
          transition={{ duration: 12 + (i % 4) * 3, repeat: Infinity, ease: 'easeInOut' }}
          style={{
            fontSize: 34,
            filter: 'blur(2px) saturate(0.9)',
            opacity: 0.08
          }}
        >
          {ic}
        </motion.span>
      ))}
    </div>
  );
}
