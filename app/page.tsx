export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-black px-6 text-white">
      <h1 className="text-5xl font-bold">
        Dozi Music Studio
      </h1>

      <p className="mt-4 text-xl text-zinc-400">
        Your creative AI partner
      </p>

      <a
        href="/create-song"
        className="mt-8 rounded-full bg-white px-8 py-3 font-semibold text-black hover:bg-zinc-200"
      >
        Create a New Song
      </a>
    </main>
  );
}