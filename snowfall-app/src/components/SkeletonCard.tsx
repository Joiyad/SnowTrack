const SkeletonCard = () => (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-5 backdrop-blur-md animate-pulse h-[200px]">
        <div className="flex justify-between mb-4">
            <div className="space-y-2">
                <div className="h-6 w-32 bg-white/10 rounded"></div>
                <div className="h-4 w-24 bg-white/10 rounded"></div>
            </div>
            <div className="h-10 w-10 bg-white/10 rounded-full"></div>
        </div>
        <div className="h-6 w-24 bg-white/10 rounded mb-4"></div>
        <div className="space-y-2 mt-6">
            <div className="h-3 w-full bg-white/10 rounded"></div>
            <div className="h-2 w-full bg-white/10 rounded"></div>
        </div>
    </div>
);

export default SkeletonCard;
