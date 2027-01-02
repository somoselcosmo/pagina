/* El dedo que enseña un gesto solo, en las instrucciones. La punta es su origen. Los estilos están en src/estilos/instrucciones.css. */
import type { Ref } from 'react';

export default function Dedo({ ref }: { ref: Ref<SVGSVGElement> }) {
  return (
    <svg className="ins-dedo" ref={ref} viewBox="0 0 46 54" width="46" height="54" aria-hidden="true">
      <path d="M11 7a5 5 0 0 1 10 0v15c0-4 8-4 8 1 0-4 7.500-3.500 7.500 1.500 0-3.500 6.500-3 6.500 2.500v9c0 10-7 16-16 16h-3c-6 0-9.500-2.500-12-6.500L4.400 33.500c-2-3.600 2.400-7 5.300-4L11 31z" />
      <path d="M21 22v6.500M29 23v5.500M36.500 24.500V29" />
    </svg>
  );
}
