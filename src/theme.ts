/* Chakra UI in this site's look. Colours come from the CSS variables in styles/site.css, so there is one place to change them.
   Only the parts we use are described here; the rest of Chakra's default theme stays out of the bundle. */
import { createSystem, defaultBaseConfig, defineConfig, defineRecipe, defineSlotRecipe } from '@chakra-ui/react';
import { accordionAnatomy, checkboxAnatomy, collapsibleAnatomy, dialogAnatomy, fieldAnatomy, pinInputAnatomy, radioCardAnatomy, segmentGroupAnatomy, selectAnatomy, sliderAnatomy } from '@chakra-ui/react/anatomy';

const OUT = 'cubic-bezier(.23,1,.32,1)', PHONE = '@media (max-width: 600px)', HOVER = '@media (hover: hover)';
const ring = { outline: '3px solid var(--focus)', outlineOffset: '2px' };
const box = { width: '100%', minHeight: '54px', padding: '6px 14px', fontFamily: 'inherit', fontSize: '17px', fontWeight: 500, color: 'var(--ink)', background: 'var(--field)', border: '1.5px solid var(--line)', borderRadius: '14px', transition: 'border-color .16s, background-color .16s', _focusVisible: { ...ring, outlineOffset: '0px', borderColor: 'transparent' }, _invalid: { borderColor: 'var(--bad)' }, _placeholder: { color: 'var(--muted)', opacity: 1 } };

const button = defineRecipe({
  className: 'btn',
  base: { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px', border: 0, fontFamily: 'inherit', fontSize: '17px', lineHeight: 1.25, cursor: 'pointer', textDecoration: 'none', transition: `transform .16s ${OUT}, background-color .16s, color .16s`, _focusVisible: ring },
  variants: { variant: {
    solid: { background: '#fff', color: '#0d0824', fontWeight: 700, minHeight: '52px', padding: '12px 28px', borderRadius: '16px', _active: { transform: 'scale(.97)' }, _disabled: { background: 'var(--rule)', color: 'var(--ink)', cursor: 'not-allowed' }, [HOVER]: { '&:hover:not(:disabled)': { background: '#ddd4ff' } } },
    outline: { background: 'none', color: 'var(--ink)', fontWeight: 600, minHeight: '52px', padding: '0 26px', borderRadius: '16px', boxShadow: 'inset 0 0 0 1.5px var(--line)', _active: { transform: 'scale(.97)' }, [HOVER]: { '&:hover': { background: '#ffffff14' } } },
    plain: { display: 'inline', background: 'none', color: 'inherit', fontSize: 'inherit', padding: 0, minHeight: '28px', textDecoration: 'underline', textUnderlineOffset: '3px' },
    ghost: { width: '44px', height: '44px', flex: 'none', background: 'none', color: 'inherit', borderRadius: '12px', _active: { transform: 'scale(.94)' }, [HOVER]: { '&:hover': { background: '#ffffff14' } } }
  } },
  defaultVariants: { variant: 'solid' }
});
const input = defineRecipe({ className: 'input', base: box });

const field = defineSlotRecipe({ className: 'field', slots: fieldAnatomy.keys(), base: {
  root: { display: 'grid', gap: '6px', width: '100%' }, label: { fontWeight: 500, fontSize: '15px' }, errorText: { color: 'var(--bad)', fontSize: '15px', lineHeight: 1.4, animation: `drop .2s ${OUT}` } } });
const select = defineSlotRecipe({ className: 'select', slots: selectAnatomy.keys(), base: {
  root: { display: 'grid', gap: '6px', width: '100%' }, label: { fontWeight: 500, fontSize: '15px' }, control: { position: 'relative' },
  trigger: { ...box, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', textAlign: 'start', cursor: 'pointer', '& > svg': { transition: `transform .2s ${OUT}` }, _open: { borderColor: 'var(--accent)', '& > svg': { transform: 'rotate(180deg)' } } },
  positioner: { zIndex: '20 !important' },
  content: { background: '#1c1928', color: 'var(--ink)', borderRadius: '16px', padding: '6px', boxShadow: 'inset 0 0 0 1px #ffffff1f, 0 24px 60px #000a', maxHeight: 'min(360px, var(--available-height))', overflowY: 'auto', outline: 0, transformOrigin: 'var(--transform-origin)', _open: { animation: `pop .18s ${OUT}` }, _closed: { animation: 'unpop .12s ease-in' } },
  item: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', minHeight: '44px', padding: '6px 12px', borderRadius: '11px', cursor: 'pointer', _highlighted: { background: '#ffffff14' }, _checked: { fontWeight: 600 } }, itemIndicator: { color: 'var(--accent)' } } });
const checkbox = defineSlotRecipe({ className: 'check', slots: checkboxAnatomy.keys(), base: {
  root: { display: 'inline-flex', alignItems: 'flex-start', gap: '12px', cursor: 'pointer', position: 'relative', paddingBlock: '10px' }, label: { fontSize: '15px', lineHeight: 1.5 },
  control: { flex: 'none', width: '24px', height: '24px', display: 'grid', placeItems: 'center', borderRadius: '8px', border: '1.5px solid var(--line)', background: 'var(--field)', color: '#0d0824', transition: 'background-color .16s, border-color .16s',
    '& svg': { width: '16px', height: '16px', strokeWidth: 3, opacity: 0, transform: 'scale(.6)', transition: `opacity .14s, transform .18s ${OUT}` }, _checked: { background: 'var(--accent)', borderColor: 'var(--accent)', '& svg': { opacity: 1, transform: 'none' } }, _invalid: { borderColor: 'var(--bad)' }, _focusVisible: ring } } });
const slider = defineSlotRecipe({ className: 'slider', slots: sliderAnatomy.keys(), base: {
  root: { display: 'grid', gap: '2px', touchAction: 'pan-y' }, label: { fontWeight: 500 }, valueText: { fontWeight: 700, fontVariantNumeric: 'tabular-nums' },
  control: { position: 'relative', display: 'flex', alignItems: 'center', height: '36px', cursor: 'pointer' }, track: { flex: 1, height: '6px', borderRadius: '99px', background: '#ffffff24', overflow: 'hidden' }, range: { height: '100%', background: 'var(--accent)' },
  thumb: { width: '24px', height: '24px', borderRadius: '99px', background: '#fff', boxShadow: '0 0 0 4px #0d082499', outline: 0, cursor: 'grab', '&:is(:focus-visible, [data-focus-visible], :has(:focus-visible))': ring, '&[data-dragging]': { cursor: 'grabbing', boxShadow: '0 0 0 9px #a996ff40' }, transition: 'box-shadow .16s' } } });
/* The white pill travels to the chosen option */
const segmentGroup = defineSlotRecipe({ className: 'seg', slots: segmentGroupAnatomy.keys(), base: {
  root: { display: 'inline-flex', flexWrap: 'wrap', position: 'relative', isolation: 'isolate', gap: '2px', padding: '4px', borderRadius: '16px', background: 'var(--soft)', boxShadow: 'inset 0 0 0 1px #ffffff12' },
  indicator: { position: 'absolute', zIndex: -1, width: 'var(--width)', height: 'var(--height)', left: 'var(--left)', top: 'var(--top)', background: '#fff', borderRadius: '12px' },
  item: { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', minHeight: '46px', padding: '4px 16px', borderRadius: '12px', fontWeight: 500, whiteSpace: 'nowrap', cursor: 'pointer', transition: 'color .18s', _checked: { color: '#0d0824' }, '&:has(input:focus-visible)': ring, [PHONE]: { padding: '4px 12px' } } },
  variants: { tone: { quiet: { root: { background: 'none', boxShadow: 'none', padding: 0, flexWrap: 'nowrap' }, indicator: { background: '#ffffff1f' }, item: { minHeight: '44px', minWidth: '44px', padding: '0 8px', _checked: { color: '#fff', fontWeight: 700 } } } } } });
const radioCard = defineSlotRecipe({ className: 'pick', slots: radioCardAnatomy.keys(), base: {
  root: { display: 'grid', gap: '8px', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))' },
  item: { position: 'relative', display: 'flex', gap: '10px', alignItems: 'center', padding: '10px', borderRadius: '14px', border: '1.5px solid var(--line)', fontWeight: 600, lineHeight: 1.25, cursor: 'pointer', transition: 'border-color .16s, background-color .16s', _checked: { borderColor: 'var(--accent)', background: 'var(--tint)' }, '&:has(input:focus-visible)': ring } } });
const pinInput = defineSlotRecipe({ className: 'pin', slots: pinInputAnatomy.keys(), base: {
  root: { display: 'grid', gap: '6px' }, label: { fontWeight: 500, fontSize: '15px' }, control: { display: 'flex', gap: '8px' }, input: { ...box, width: '60px', height: '64px', padding: 0, textAlign: 'center', fontSize: '26px' } } });
/* Phone: the dialog rises from the bottom edge. Larger screens: it settles in the middle. */
const dialog = defineSlotRecipe({ className: 'dlg', slots: dialogAnatomy.keys(), base: {
  backdrop: { position: 'fixed', inset: 0, zIndex: 10, background: 'var(--scrim)', _open: { animation: 'fade .2s ease-out' }, _closed: { animation: 'unfade .18s ease-in' } },
  positioner: { position: 'fixed', inset: 0, zIndex: 11, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '12px', [PHONE]: { alignItems: 'flex-end', padding: '12px 0 0' } },
  content: { width: '100%', maxWidth: '520px', maxHeight: '100%', overflow: 'auto', overscrollBehavior: 'contain', background: 'var(--paper)', color: 'var(--ink)', borderRadius: '24px', boxShadow: '0 0 0 1px var(--rule), 0 30px 80px #0009', outline: 0, _open: { animation: `rise .26s ${OUT}` }, _closed: { animation: 'sink .16s ease-in' }, [PHONE]: { borderRadius: '24px 24px 0 0', _open: { animation: 'sheet .3s cubic-bezier(.32,.72,0,1)' }, _closed: { animation: 'unsheet .2s ease-in' } } },
  title: { margin: 0, fontSize: '20px', lineHeight: 1.2, fontWeight: 500 } } });
const fold = { overflow: 'hidden', _open: { animation: `grow .28s ${OUT}` }, _closed: { animation: `shrink .2s ${OUT}` } };
const collapsible = defineSlotRecipe({ className: 'fold', slots: collapsibleAnatomy.keys(), base: { content: fold } });
const accordion = defineSlotRecipe({ className: 'rows', slots: accordionAnatomy.keys(), base: {
  root: { position: 'relative' }, item: { borderBottom: '1px solid var(--rule)', background: 'var(--paper)', overflowAnchor: 'none' },
  itemTrigger: { width: '100%', display: 'grid', gridTemplateColumns: 'auto minmax(0,1fr) auto 24px', gap: '16px', alignItems: 'center', padding: '14px 0', border: 0, background: 'none', color: 'inherit', font: 'inherit', textAlign: 'start', cursor: 'pointer', borderRadius: '12px', _focusVisible: ring, [PHONE]: { gap: '12px', gridTemplateColumns: 'auto minmax(0,1fr) auto 20px' } },
  itemIndicator: { display: 'inline-flex', transition: `transform .24s ${OUT}`, _open: { transform: 'rotate(180deg)' } }, itemContent: fold } });

export const system = createSystem(defaultBaseConfig, defineConfig({
  preflight: false,
  theme: {
    keyframes: {
      fade: { from: { opacity: 0 } }, unfade: { to: { opacity: 0 } },
      drop: { from: { opacity: 0, transform: 'translateY(-4px)' } },
      pop: { from: { opacity: 0, transform: 'scale(.96) translateY(-4px)' } }, unpop: { to: { opacity: 0, transform: 'scale(.98)' } },
      rise: { from: { opacity: 0, transform: 'translateY(16px) scale(.985)' } }, sink: { to: { opacity: 0, transform: 'translateY(8px)' } },
      sheet: { from: { transform: 'translateY(100%)' } }, unsheet: { to: { transform: 'translateY(100%)' } },
      grow: { from: { height: 0, opacity: 0 }, to: { height: 'var(--height)', opacity: 1 } }, shrink: { from: { height: 'var(--height)', opacity: 1 }, to: { height: 0, opacity: 0 } }
    },
    recipes: { button, input },
    slotRecipes: { field, select, checkbox, slider, segmentGroup, radioCard, pinInput, dialog, collapsible, accordion }
  }
}));
