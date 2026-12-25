/* Chakra UI controls, set up the way this site uses them */
import { Button, Checkbox, Collapsible, createListCollection, Dialog as Box, Field, Input, Portal, SegmentGroup, Select, Slider } from '@chakra-ui/react';
import { useMemo, useState, type ComponentProps, type ReactNode } from 'react';
import { t } from '../lib/i18n';
import { Icon } from './ui';

export type Option = { value: string; label: string };
export function Pick({ label, value, options, onChange }: { label: string; value: string; options: Option[]; onChange: (v: string) => void }) {
  const key = options.map(o => o.label).join('|'), items = useMemo(() => createListCollection({ items: options }), [key]);
  return <Select.Root collection={items} value={[value]} onValueChange={d => d.value[0] !== undefined && onChange(d.value[0])} positioning={{ sameWidth: true, gutter: 6 }}>
    <Select.Label>{label}</Select.Label><Select.Control><Select.Trigger><Select.ValueText /><Icon n="down" /></Select.Trigger></Select.Control>
    <Portal><Select.Positioner><Select.Content>{options.map(o => <Select.Item item={o} key={o.value}><Select.ItemText>{o.label}</Select.ItemText><Select.ItemIndicator><Icon n="ok" /></Select.ItemIndicator></Select.Item>)}</Select.Content></Select.Positioner></Portal>
  </Select.Root>;
}
export function Segments({ label, value, options, onChange, quiet }: { label: string; value: string; options: Option[]; onChange: (v: string) => void; quiet?: boolean }) {
  return <SegmentGroup.Root value={value} onValueChange={d => d.value && onChange(d.value)} aria-label={label} {...(quiet ? { tone: 'quiet' } : {}) as object}>
    <SegmentGroup.Indicator />{options.map(o => <SegmentGroup.Item key={o.value} value={o.value}><SegmentGroup.ItemText>{o.label}</SegmentGroup.ItemText><SegmentGroup.ItemHiddenInput /></SegmentGroup.Item>)}</SegmentGroup.Root>;
}
export function Range({ id, label, value, min, max, step = 1, show, onChange }: { id: string; label: string; value: number; min: number; max: number; step?: number; show: (v: number) => string; onChange: (v: number) => void }) {
  return <Slider.Root id={id} min={min} max={max} step={step} value={[value]} onValueChange={d => onChange(d.value[0]!)} getAriaValueText={d => show(d.value)}>
    <div className="over"><Slider.Label>{label}</Slider.Label><Slider.ValueText>{show(value)}</Slider.ValueText></div>
    <Slider.Control><Slider.Track><Slider.Range /></Slider.Track><Slider.Thumb index={0}><Slider.HiddenInput /></Slider.Thumb></Slider.Control></Slider.Root>;
}
export function Text({ label, error, before, ...input }: { label: string; error?: string | false | null; before?: string } & ComponentProps<typeof Input>) {
  const box = <Input {...input} />;
  return <Field.Root invalid={!!error}><Field.Label>{label}</Field.Label>{before ? <span className="tel"><span>{before}</span>{box}</span> : box}<Field.ErrorText>{error}</Field.ErrorText></Field.Root>;
}
export function Tick({ checked, onChange, invalid, children }: { checked: boolean; onChange: (v: boolean) => void; invalid?: boolean; children: ReactNode }) {
  return <Checkbox.Root checked={checked} invalid={invalid} onCheckedChange={d => onChange(d.checked === true)}><Checkbox.HiddenInput /><Checkbox.Control><Icon n="ok" /></Checkbox.Control><Checkbox.Label>{children}</Checkbox.Label></Checkbox.Root>;
}
/* Mounted when asked for. onClose runs after the closing animation, so the parent can let go of the data then. */
export function Dialog({ onClose, className = '', children }: { onClose: () => void; className?: string; children: (close: () => void) => ReactNode }) {
  const [open, setOpen] = useState(true), close = () => setOpen(false);
  return <Box.Root open={open} onOpenChange={d => setOpen(d.open)} onExitComplete={onClose}><Portal><Box.Backdrop /><Box.Positioner><Box.Content className={'flow ' + className}>{children(close)}</Box.Content></Box.Positioner></Portal></Box.Root>;
}
export const Title = ({ children }: { children: ReactNode }) => <Box.Title asChild><h2>{children}</h2></Box.Title>;
export const CloseButton = ({ onClick }: { onClick: () => void }) => <Button type="button" variant="ghost" onClick={onClick} aria-label={t('Bağla', 'Close')}><Icon n="x" /></Button>;
export const Fold = ({ open, children }: { open: boolean; children: ReactNode }) => <Collapsible.Root open={open} lazyMount unmountOnExit><Collapsible.Content>{children}</Collapsible.Content></Collapsible.Root>;
/* The button under a list that is cut short, and brings it back again */
export const More = ({ open, onClick, children }: { open: boolean; onClick: () => void; children: ReactNode }) => <Button type="button" variant="outline" className="all" aria-expanded={open} onClick={onClick}>{open ? t('Daha az göstər', 'Show fewer') : children}<span className={'turn' + (open ? ' on' : '')}><Icon n="down" /></span></Button>;
export { Button };
