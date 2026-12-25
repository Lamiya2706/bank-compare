/* A section title whose words light up while it scrolls into view (see useReading) */
export const Light = ({ children }: { children: string }) => <h2 data-light="">{children.split(' ').map((w, i) => <span key={i}>{w} </span>)}</h2>;
