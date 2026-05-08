export default function LoadingSpinner({ text = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 animate-fade-in">
      <div className="relative">
        <div className="w-12 h-12 rounded-full border-2 border-surface-700"></div>
        <div className="absolute top-0 left-0 w-12 h-12 rounded-full border-2 border-primary-500 border-t-transparent animate-spin"></div>
      </div>
      <p className="mt-4 text-surface-400 text-sm font-medium">{text}</p>
    </div>
  );
}
