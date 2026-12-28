/** Logotipo de Bocetin Digital (letras blancas sobre el rosa de la marca). */
export default function Logo({ className = "h-11" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center rounded-2xl bg-marca px-3 py-1.5 ${className}`}>
      <img src="/logo-bocetin.png" alt="Bocetin Digital" width={525} height={225} className="h-full w-auto" />
    </span>
  );
}
