/* Offers as rows that open. Chakra's accordion gives the keyboard handling and the smooth height. */
import { Accordion } from '@chakra-ui/react';
import type { ReactNode, Ref } from 'react';
import { Icon } from './ui';

export type Row = { id: string; mark: ReactNode; name: ReactNode; sub: ReactNode; mid?: ReactNode; figure: ReactNode; body: () => ReactNode };
export function Rows({ rows, open, onOpen, box }: { rows: Row[]; open?: string[]; onOpen?: (v: string[]) => void; box: Ref<HTMLDivElement> }) {
  return <Accordion.Root ref={box} className="list" multiple collapsible lazyMount unmountOnExit {...(open ? { value: open, onValueChange: (d: { value: string[] }) => onOpen?.(d.value) } : {})}>
    {rows.map(r => <Accordion.Item key={r.id} value={r.id} data-row={r.id} data-offer={r.id}><h3 className="bare"><Accordion.ItemTrigger className={r.mid !== undefined ? 'four' : ''}>
      {r.mark}<span className="n"><b>{r.name}</b><span>{r.sub}</span></span>{r.mid !== undefined && <span className="earn">{r.mid}</span>}<span className="k">{r.figure}</span><Accordion.ItemIndicator><Icon n="down" /></Accordion.ItemIndicator></Accordion.ItemTrigger></h3>
      <Accordion.ItemContent><div className="more">{r.body()}</div></Accordion.ItemContent></Accordion.Item>)}</Accordion.Root>;
}
