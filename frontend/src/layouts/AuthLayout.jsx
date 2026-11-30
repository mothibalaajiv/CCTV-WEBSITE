import { Outlet } from "react-router-dom";

export default function AuthLayout() {
  return (
    <div className="relative min-h-screen bg-[#0B1520] text-[#F4F5F3] flex items-center justify-center p-4 sm:p-6 lg:p-10 overflow-hidden">
      {/* Subtle ambient corporate aura */}
      <div className="pointer-events-none absolute -top-40 -right-40 h-[28rem] w-[28rem] rounded-full bg-[#C6A66B]/5 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -left-40 h-[28rem] w-[28rem] rounded-full bg-[#243B50]/25 blur-3xl" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(#1E3347_1px,transparent_1px)] [background-size:32px_32px] opacity-20" />
      
      <div className="relative z-10 w-full max-w-5xl">
        <Outlet />
      </div>
    </div>
  );
}
