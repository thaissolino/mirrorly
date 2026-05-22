export function Belief() {
  return (
    <section className="relative px-6 py-32">
      <div className="absolute inset-0 grid-bg opacity-50" aria-hidden="true" />
      <div className="relative mx-auto max-w-4xl text-center">
        <p className="font-display text-2xl font-medium leading-tight tracking-tight text-foreground sm:text-5xl md:text-6xl">
          “O problema nunca foi falta de <span className="text-muted-foreground">respostas</span>.
          <br />
          Foi nunca ter encarado as <span className="text-gradient-primary">perguntas certas</span>.”
        </p>
      </div>
    </section>
  );
}