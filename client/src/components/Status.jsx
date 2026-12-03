export default function Status({ value }) { return <span className={`status ${value.toLowerCase().replace(' ', '-')}`}>{value}</span>; }
