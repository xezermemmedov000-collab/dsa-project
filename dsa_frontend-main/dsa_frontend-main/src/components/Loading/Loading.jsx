const LoadingScreen = () => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-white">
    <div className="flex flex-col items-center gap-4">
      <div className="w-12 h-12 border-4 border-gray-300 border-t-[#1a1135] rounded-full animate-spin"></div>
      <p className="text-[#1a1135] text-base font-medium animate-pulse">
        Yüklənir...
      </p>
    </div>
  </div>
);

export default LoadingScreen;
