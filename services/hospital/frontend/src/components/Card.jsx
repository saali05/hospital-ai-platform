import React from "react";
import { motion } from "framer-motion";

const Card = ({ children, title, subtitle, action, className = "", noPad = false, hover = false }) => {
  return (
    <motion.div
      whileHover={hover ? { y: -4, transition: { duration: 0.2 } } : {}}
      className={`bg-white rounded-[16px] shadow-card border border-slate-100 overflow-hidden transition-shadow duration-300 ${hover ? "hover:shadow-modal" : ""} ${className}`}
    >
      {(title || subtitle || action) && (
        <div className={`relative flex items-center justify-between ${noPad ? "px-6 pt-6" : "px-6 pt-6 pb-4"} mb-0 border-b border-slate-100 bg-gradient-to-r from-slate-50/50 to-white`}>
          <div>
            {title && (
              <h3 className="text-[15px] font-bold text-slate-900 leading-none tracking-tight">
                {title}
              </h3>
            )}
            {subtitle && (
              <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">{subtitle}</p>
            )}
          </div>
          {action && <div className="flex items-center ml-4">{action}</div>}
        </div>
      )}
      <div className={`${noPad ? "" : "p-6"}`}>{children}</div>
    </motion.div>
  );
};

export default Card;
