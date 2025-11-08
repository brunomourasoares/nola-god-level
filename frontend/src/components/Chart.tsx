import React from 'react';
import type { TooltipProps } from 'recharts';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useTranslation } from 'react-i18next';

interface ChartProps {
  title: string;
  data: any[];
  type: 'line' | 'bar' | 'pie';
  dataKey: string;
  xAxisKey?: string;
  dataLabel?: string;
  isCurrency?: boolean;
  height?: number;
  showLegend?: boolean; // novo prop
}

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];

/**
 * Trunca string longa para o tamanho máximo
 */
const truncateLabel = (label: string, maxLength: number = 20): string => {
  if (!label) return '';
  if (label.length <= maxLength) return label;
  return label.substring(0, maxLength - 3) + '...';
};

/**
 * Formata o label do eixo X (data ou nome)
 */
const formatXAxisLabel = (label: string | number, t: any): string => {
  if (!label) return '';

  // Se parece com ISO date (contém T ou múltiplos hífens)
  if (typeof label === 'string' && (label.includes('T') || (label.match(/-/g) || []).length >= 2)) {
    try {
      return new Date(label).toLocaleDateString(t('common.lang') === 'en' ? 'en-US' : 'pt-BR');
    } catch {
      return String(label);
    }
  }

  return String(label);
};

/**
 * Formata o valor para exibição
 */
const formatDisplayValue = (value: any, t: any): string => {
  if (typeof value !== 'number' || isNaN(value)) {
    return '0,00';
  }
  const isCurrency = value > 100 || (value * 100) % 1 !== 0;
  if (isCurrency) {
    return new Intl.NumberFormat(t('common.lang') === 'en' ? 'en-US' : 'pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  }
  return value.toLocaleString(t('common.lang') === 'en' ? 'en-US' : 'pt-BR');
};

/**
 * Custom Tooltip melhorado em português
 */
const CustomTooltip: React.FC<TooltipProps<number, string>> = (props: any) => {
  const { t } = useTranslation();
  const { active, payload, label } = props;

  if (active && payload && payload.length) {
    return (
      <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 border-2 border-blue-300 rounded-lg shadow-xl backdrop-blur-sm">
        {/* Header com label/data */}
        <p className="text-blue-900 font-bold text-sm mb-2 border-b border-blue-300 pb-2">
          {formatXAxisLabel(label, t)}
        </p>

        {/* Valores */}
        <div className="space-y-1">
          {payload.map((entry: any, index: number) => (
            <div key={index} className="flex items-center gap-2">
              <div
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: entry.color }}
              ></div>
              <span className="text-blue-800 font-semibold text-sm">
                {entry.name}:
              </span>
              <span className="text-blue-900 font-bold text-sm">
                {formatDisplayValue(entry.value, t)}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return null;
};

/**
 * Custom label para XAxis com datas formatadas
 */
const CustomXAxisLabel = (props: any) => {
  const { t } = useTranslation();
  const { x, y, payload } = props;
  const formattedLabel = formatXAxisLabel(payload.value, t);

  return (
    <g transform={`translate(${x},${y})`}>
      <text
        x={0}
        y={0}
        dy={4}
        textAnchor="middle"
        fill="#6b7280"
        fontSize={12}
      >
        {formattedLabel}
      </text>
    </g>
  );
};

export const Chart: React.FC<ChartProps> = ({
  title,
  data,
  type,
  dataKey,
  xAxisKey = 'label',
  dataLabel,
  height = 300,
  showLegend = true,
}) => {
  const { t } = useTranslation();

  if (!data || data.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow p-3 sm:p-6">
        <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-4">{title}</h3>
        <p className="text-sm sm:text-base text-gray-500">{t('common.noData')}</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow p-3 sm:p-6">
      <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-4">{title}</h3>
      <ResponsiveContainer width="100%" height={height}>
        {type === 'line' && (
          <LineChart data={data} margin={{ bottom: 40 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis
              dataKey={xAxisKey}
              tick={<CustomXAxisLabel />}
              height={60}
            />
            <YAxis />
            <Tooltip content={<CustomTooltip />} cursor={{ strokeDasharray: '3 3' }} />
            {showLegend && (
              <Legend
                layout="horizontal"
                align="center"
                verticalAlign="top"
                wrapperStyle={{ width: '100%', overflow: 'hidden', whiteSpace: 'nowrap' }}
                iconType="line"
                formatter={(value: string) => truncateLabel(value, 25)}
              />
            )}
            <Line
              type="monotone"
              dataKey={dataKey}
              stroke="#3B82F6"
              strokeWidth={2}
              dot={{ fill: '#3B82F6', r: 4 }}
              activeDot={{ r: 6 }}
              name={dataLabel || t('charts.value')}
            />
          </LineChart>
        )}

        {type === 'bar' && (
          <BarChart data={data} margin={{ bottom: 80, top: 10, left: 10, right: 10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis
              dataKey={xAxisKey}
              tick={<CustomXAxisLabel />}
              height={100}
              interval={0}
              angle={-45}
              textAnchor="end"
            />
            <YAxis />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'transparent' }} />
            {showLegend && (
              <Legend
                layout="horizontal"
                align="center"
                verticalAlign="top"
                wrapperStyle={{ width: '100%', overflow: 'hidden', whiteSpace: 'nowrap' }}
                iconType="square"
                formatter={(value: string) => truncateLabel(value, 25)}
              />
            )}
            <Bar
              dataKey={dataKey}
              fill="#3B82F6"
              name={dataLabel || t('charts.value')}
              radius={[8, 8, 0, 0]}
            />
          </BarChart>
        )}

        {type === 'pie' && (
          <PieChart>
            <Pie
              data={data}
              cx="40%"
              cy="50%"
              labelLine={false}
              label={({ name, percent }: any) => {
                const truncatedName = truncateLabel(String(name), 15);
                return `${truncatedName}: ${((percent as number) * 100).toFixed(1)}%`;
              }}
              outerRadius={80}
              fill="#8884d8"
              dataKey={dataKey}
              nameKey={xAxisKey}
            >
              {data.map((_entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            {showLegend && (
              <Legend
                layout="horizontal"
                align="center"
                verticalAlign="bottom"
                wrapperStyle={{ width: '100%', overflow: 'hidden', whiteSpace: 'nowrap' }}
                formatter={(value: string) => truncateLabel(value, 25)}
              />
            )}
          </PieChart>
        )}
      </ResponsiveContainer>
    </div>
  );
};
