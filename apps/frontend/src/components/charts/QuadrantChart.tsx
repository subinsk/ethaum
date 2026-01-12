"use client"

import { ResponsiveContainer, ScatterChart, Scatter, XAxis, YAxis, Tooltip, Cell, ReferenceLine, Label } from 'recharts'

interface QuadrantChartProps {
    data: { x: number, y: number, name: string, color?: string }[]
    highlightId?: string | null
    height?: number
}

// Simple Recharts Implementation for MVP
export function QuadrantChart({ data, highlightId, height = 300 }: QuadrantChartProps) {

    return (
        <div style={{ width: '100%', height: height }} className="relative bg-card rounded-xl border p-4">
            {/* Background Labels */}
            <div className="absolute inset-0 pointer-events-none flex flex-col p-8">
                <div className="flex-1 flex flex-row">
                    <div className="flex-1 border-r border-b border-border/50 flex items-start justify-start p-2 text-xs font-bold text-muted-foreground uppercase">Niche Player</div>
                    <div className="flex-1 border-b border-border/50 flex items-start justify-end p-2 text-xs font-bold text-muted-foreground uppercase">Visionary</div>
                </div>
                <div className="flex-1 flex flex-row">
                    <div className="flex-1 border-r border-border/50 flex items-end justify-start p-2 text-xs font-bold text-muted-foreground uppercase">Contender</div>
                    <div className="flex-1 flex items-end justify-end p-2 text-xs font-bold text-muted-foreground uppercase">Leader</div>
                </div>
            </div>

            <ResponsiveContainer width="100%" height="100%">
                <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                    <XAxis type="number" dataKey="x" name="Traction" range={[0, 100]} hide />
                    <YAxis type="number" dataKey="y" name="Maturity" range={[0, 100]} hide />
                    <Tooltip
                        cursor={{ strokeDasharray: '3 3' }}
                        content={({ active, payload }) => {
                            if (active && payload && payload.length) {
                                const d = payload[0].payload
                                return (
                                    <div className="bg-popover p-3 border rounded-lg shadow-lg text-xs">
                                        <p className="font-bold mb-1 text-popover-foreground">{d.name}</p>
                                        <p className="text-muted-foreground">Traction: {d.x}</p>
                                        <p className="text-muted-foreground">Maturity: {d.y}</p>
                                    </div>
                                )
                            }
                            return null
                        }}
                    />
                    <Scatter name="Startups" data={data}>
                        {data.map((entry, index) => (
                            <Cell
                                key={`cell-${index}`}
                                fill={entry.color || (highlightId === entry.name ? 'hsl(var(--primary))' : 'hsl(var(--muted))')}
                                fillOpacity={highlightId ? (highlightId === entry.name ? 1 : 0.3) : 0.8}
                                stroke="none"
                            />
                        ))}
                    </Scatter>
                </ScatterChart>
            </ResponsiveContainer>
        </div>
    )
}
