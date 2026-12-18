/*
  A diferencia del layout, el template se vuelve a montar en cada navegacion:
  asi cada pantalla aparece con un fundido corto.
*/
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="animate-aparecer">{children}</div>;
}
