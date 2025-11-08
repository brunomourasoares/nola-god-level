// Utilitários para exportar dados em CSV e PDF (charts)

import jsPDF from 'jspdf';

/**
 * Converte um elemento SVG do Recharts em PNG (data URL)
 */
async function svgElementToPngDataUrl(svgEl: SVGSVGElement, pixelWidth: number, pixelHeight: number): Promise<string> {
  return new Promise((resolve, reject) => {
    try {
      const cloned = svgEl.cloneNode(true) as SVGSVGElement;
      if (!cloned.getAttribute('xmlns')) cloned.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      if (!cloned.getAttribute('xmlns:xlink')) cloned.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink');
      cloned.setAttribute('width', `${Math.max(1, Math.round(pixelWidth))}`);
      cloned.setAttribute('height', `${Math.max(1, Math.round(pixelHeight))}`);

      // Reduzir legendas no SVG exportado (evitar ocupar espaço excessivo)
      try {
        const legendNodes = cloned.querySelectorAll('[class*="legend"]');
        legendNodes.forEach((node) => {
          const el = node as SVGElement;
          el.setAttribute('font-size', '9');
          const textNodes = el.querySelectorAll('text');
          textNodes.forEach((t: any) => {
            const content = (t.textContent || '').trim();
            if (content.length > 18) t.textContent = content.slice(0, 15) + '...';
          });
        });
      } catch (_) {
        // ignore
      }

      // Serializa o SVG clonado
      const serializer = new XMLSerializer();
      const svgStr = serializer.serializeToString(cloned);
      const svgDataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgStr)}`;

      // Cria um canvas e desenha o SVG como imagem
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(pixelWidth));
      canvas.height = Math.max(1, Math.round(pixelHeight));
      const ctx = canvas.getContext('2d');
      if (!ctx) return reject(new Error('Canvas 2D context not available'));

      const img = new Image();
      img.onload = () => {
        try {
          // Fundo branco para evitar transparência / temas escuros
          ctx.save();
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.restore();
          // Desenhar SVG
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const pngUrl = canvas.toDataURL('image/png');
          resolve(pngUrl);
        } catch (e) {
          reject(e);
        }
      };
      img.onerror = () => reject(new Error('Falha ao carregar SVG como imagem'));
      img.src = svgDataUrl;
    } catch (err) {
      reject(err);
    }
  });
}

export interface PdfCoverMetric {
  label: string;
  value: string;
}

export interface ExportPdfOptions {
  perPage?: number; // quantos gráficos por página (padrão 2)
  includeCover?: boolean; // incluir capa com métricas (padrão true se cover for fornecido)
  footerText?: string; // texto de rodapé a ser impresso em todas as páginas
  pageLabel?: string; // rótulo traduzido para 'Página'
  sequential?: boolean; // quando true, empilha os gráficos sequencialmente com quebra automática de página
  singlePage?: boolean; // quando true, todos os gráficos em UMA única página (sem capa)
  metricsData?: {
    totalSales?: PdfCoverMetric;
    revenue?: PdfCoverMetric;
    averageTicket?: PdfCoverMetric;
    totalCustomers?: PdfCoverMetric;
  };
  cover?: {
    title?: string;
    subtitle?: string;
    metrics?: PdfCoverMetric[];
  };
}

function renderFooter(
  pdf: jsPDF,
  pageWidth: number,
  pageHeight: number,
  margin: number,
  footerText?: string,
  pageNumber?: number,
  pageLabel: string = 'Página'
) {
  const footerReserve = 15; // espaço reservado para footer (mm)
  const availFooterWidth = pageWidth - margin * 2;

  const leftText = footerText || '';
  const rightText = pageNumber ? `${pageLabel} ${pageNumber}` : '';

  // Calcular tamanho de fonte baseado no comprimento do texto
  let fontSize = 9;
  let leftTextWidth = 0;
  let rightTextWidth = 0;

  pdf.setFontSize(fontSize);
  leftTextWidth = pdf.getTextWidth(leftText);
  rightTextWidth = pdf.getTextWidth(rightText);

  // Se o texto for muito longo, reduzir font size
  const totalWidth = leftTextWidth + rightTextWidth + 5; // 5mm de espaço entre
  if (totalWidth > availFooterWidth) {
    fontSize = Math.max(6, Math.floor(fontSize * availFooterWidth / totalWidth));
    pdf.setFontSize(fontSize);
    leftTextWidth = pdf.getTextWidth(leftText);
    rightTextWidth = pdf.getTextWidth(rightText);
  }

  // Quebrar footer em 2 linhas se ainda for muito longo
  const footerY = pageHeight - footerReserve;
  pdf.setTextColor(100);

  if (leftTextWidth + rightTextWidth > availFooterWidth * 0.9) {
    // Linha 1: esquerda
    if (leftText) pdf.text(leftText, margin, footerY);
    // Linha 2: direita
    if (rightText) {
      pdf.text(rightText, pageWidth - margin - rightTextWidth, footerY + fontSize / 4);
    }
  } else {
    // Uma única linha
    if (leftText) pdf.text(leftText, margin, footerY);
    if (rightText) {
      pdf.text(rightText, pageWidth - margin - rightTextWidth, footerY);
    }
  }
}

function renderMetricsHeader(
  pdf: jsPDF,
  pageWidth: number,
  margin: number,
  metricsData?: ExportPdfOptions['metricsData']
): number {
  if (!metricsData) return 0;

  const metrics = Object.values(metricsData).filter((m): m is PdfCoverMetric => m !== undefined);
  if (metrics.length === 0) return 0;

  // Renderizar 4 métricas em uma linha
  const fontSize = 8;
  const lineHeight = fontSize + 3;
  const colWidth = (pageWidth - margin * 2) / 4;
  const colMarginX = 3;

  pdf.setFontSize(fontSize - 1);
  pdf.setTextColor(100);

  let startY = margin;

  // Labels
  metrics.forEach((metric, idx) => {
    const x = margin + (idx * colWidth) + colMarginX;
    const labelText = metric.label ? metric.label.replace(/:$/, '') : '';
    pdf.text(labelText + ':', x, startY);
  });

  // Valores
  pdf.setFontSize(fontSize);
  pdf.setTextColor(20);
  startY += lineHeight;

  metrics.forEach((metric, idx) => {
    const x = margin + (idx * colWidth) + colMarginX;
    const maxColWidth = colWidth - colMarginX * 2 - 1;

    // Calcular se o valor cabe na coluna
    let displayValue = metric.value;
    const valueWidth = pdf.getTextWidth(displayValue);

    // Se não caber, reduzir fonte apenas para este valor
    let valueFontSize = fontSize;
    if (valueWidth > maxColWidth) {
      valueFontSize = Math.max(6, fontSize * maxColWidth / valueWidth);
      pdf.setFontSize(valueFontSize);
    }

    // Se ainda assim for muito longo, truncar
    if (displayValue.length > 20) {
      displayValue = displayValue.slice(0, 17) + '...';
    }

    pdf.text(displayValue, x, startY);
    pdf.setFontSize(fontSize); // resetar fonte
  });

  // Linha separadora
  pdf.setDrawColor(200);
  pdf.line(margin, startY + 4, pageWidth - margin, startY + 4);

  // Retornar altura usada
  return startY + 8;
}

function renderCover(
  pdf: jsPDF,
  pageWidth: number,
  pageHeight: number,
  margin: number,
  cover?: ExportPdfOptions['cover'],
  footerText?: string,
  pageLabel: string = 'Página',
  singlePage: boolean = false
) {
  const title = cover?.title || 'Relatório';
  const subtitle = cover?.subtitle || '';
  const metrics = cover?.metrics || [];

  if (singlePage && metrics.length > 0) {
    // Layout compacto para singlePage: título + subtítulo pequeno + métricas em 4 colunas inline

    // Título centralizado
    pdf.setFontSize(14);
    pdf.setTextColor(20);
    const titleWidth = pdf.getTextWidth(title);
    pdf.text(title, (pageWidth - titleWidth) / 2, margin + 8);

    // Subtítulo pequeno
    if (subtitle) {
      pdf.setFontSize(10);
      pdf.setTextColor(80);
      const subWidth = pdf.getTextWidth(subtitle);
      pdf.text(subtitle, (pageWidth - subWidth) / 2, margin + 15);
    }

    // Métricas em 4 colunas (lado a lado)
    pdf.setFontSize(9);
    pdf.setTextColor(30);
    const metricX = [margin, margin + (pageWidth - margin * 2) / 4, margin + (pageWidth - margin * 2) / 2, margin + 3 * (pageWidth - margin * 2) / 4];
    const metricY = margin + 22;
    const metricColWidth = (pageWidth - margin * 2) / 4 - 2;

    metrics.forEach((m, idx) => {
      const x = metricX[idx % 4];
      pdf.setFontSize(8);
      pdf.setTextColor(100);
      pdf.text(`${m.label}:`, x, metricY);
      pdf.setFontSize(9);
      pdf.setTextColor(20);

      // Verificar se o valor cabe
      let truncatedValue = m.value;
      const valueWidth = pdf.getTextWidth(truncatedValue);

      if (valueWidth > metricColWidth) {
        // Reduzir fonte se necessário
        const scaleFactor = metricColWidth / valueWidth;
        if (scaleFactor < 0.8) {
          pdf.setFontSize(9 * scaleFactor);
        }
        // Se ainda for muito longo, truncar
        if (truncatedValue.length > 18) {
          truncatedValue = truncatedValue.slice(0, 15) + '...';
        }
      }

      pdf.text(truncatedValue, x, metricY + 5);
      pdf.setFontSize(9); // resetar
    });

    // Linha separadora
    pdf.setDrawColor(200);
    pdf.line(margin, margin + 33, pageWidth - margin, margin + 33);

    // Retornar altura usada (para coordenar com charts)
    return margin + 35;
  } else {
    // Layout normal para múltiplas páginas

    // Título centralizado
    pdf.setFontSize(18);
    pdf.setTextColor(20);
    const titleWidth = pdf.getTextWidth(title);
    pdf.text(title, (pageWidth - titleWidth) / 2, margin + 20);

    if (subtitle) {
      pdf.setFontSize(12);
      pdf.setTextColor(80);
      const subWidth = pdf.getTextWidth(subtitle);
      pdf.text(subtitle, (pageWidth - subWidth) / 2, margin + 30);
    }

    // Métricas em grade 2 colunas
    if (metrics.length > 0) {
      pdf.setFontSize(12);
      pdf.setTextColor(30);
      const colX = [margin, pageWidth / 2 + 5];
      let rowY = margin + 50;
      const rowGap = 12;
      metrics.forEach((m, idx) => {
        const column = idx % 2;
        const x = colX[column];
        pdf.setFontSize(10);
        pdf.setTextColor(100);
        pdf.text(m.label, x, rowY);
        pdf.setFontSize(12);
        pdf.setTextColor(20);
        pdf.text(m.value, x, rowY + 6);
        if (column === 1) rowY += rowGap + 6;
      });
    }

    // Rodapé da capa
    renderFooter(pdf, pageWidth, pageHeight, margin, footerText, 1, pageLabel);

    return 0; // não retorna altura útil em modo múltiplas páginas
  }
}

/**
 * Exporta todos os charts (SVGs do Recharts) dentro de um container para PDF
 */
export async function exportToPDF(containerId: string, filename: string, options?: ExportPdfOptions) {
  const container = document.getElementById(containerId);
  if (!container) {
    throw new Error(`Container "${containerId}" não encontrado`);
  }

  // Removido CSS temporário que alterava as legendas no dashboard durante a exportação

  try {
    const perPage = options?.perPage ?? 2;
    const requestSequential = options?.sequential === true;
    const requestSinglePage = options?.singlePage === true;
    const includeCover = options?.includeCover ?? !!options?.cover; // permitir capa mesmo com singlePage
    const footerText = options?.footerText;
    const pageLabel = options?.pageLabel || 'Página';

    // Encontra todos os SVGs de charts do Recharts
    const svgNodes = Array.from(container.querySelectorAll('svg.recharts-surface')) as SVGSVGElement[];
    if (svgNodes.length === 0) {
      throw new Error('Nenhum gráfico encontrado para exportar');
    }

    // Cria PDF A4 retrato
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const pageWidth = pdf.internal.pageSize.getWidth(); // 210mm
    const pageHeight = pdf.internal.pageSize.getHeight(); // 297mm
    const margin = 10; // mm
    const availWidth = pageWidth - margin * 2; // mm
    const availHeight = pageHeight - margin * 2; // mm

    let currentPageNumber = 1;

    // Capa
    if (includeCover) {
      renderCover(pdf, pageWidth, pageHeight, margin, options?.cover, footerText, pageLabel);
      // Adicionar nova página para os gráficos se houver
      pdf.addPage();
      currentPageNumber++;
    }

    // Converter todos SVGs em PNG primeiro (para performance previsível)
    const images: { dataUrl: string; w: number; h: number; title?: string }[] = [];
    for (const svg of svgNodes) {
      // Obter título (se disponível)
      let title = '';
      try {
        const cardRoot = svg.closest('div');
        const heading = cardRoot?.querySelector('h3');
        title = heading?.textContent?.trim() || '';
      } catch (_) {}

      const bbox = svg.getBoundingClientRect();
      const pixelW = bbox.width || Number(svg.getAttribute('width')) || 800;
      const pixelH = bbox.height || Number(svg.getAttribute('height')) || 400;

      let dataUrl = '';
      try {
        dataUrl = await svgElementToPngDataUrl(svg, pixelW, pixelH);
      } catch (err) {
        console.error('Falha ao converter SVG para PNG:', err);
        throw new Error('Falha ao converter um dos gráficos. Verifique se os gráficos estão visíveis.');
      }

      images.push({ dataUrl, w: pixelW, h: pixelH, title });
    }

    // Distribuir imagens no PDF
    const gapY = 6; // espaço vertical entre imagens
    const titleGapY = 4; // espaço abaixo do título do gráfico

    if (requestSinglePage) {
      // Todos os gráficos na mesma página SEM capa
      let metricsHeight = 0;

      // Se houver dados de métricas, renderizar no início
      if (options?.metricsData) {
        metricsHeight = renderMetricsHeader(pdf, pageWidth, margin, options?.metricsData);
      }

      const footerReserve = 12; // espaço para footer (reduzido)
      const usableHeight = availHeight - footerReserve - metricsHeight;

      // Calcular alturas naturais (largura sempre = availWidth)
      const blocks = images.map(img => {
        const titleBlock = img.title ? (titleGapY + 3) : 0; // título bem reduzido
        const imgHmmNatural = availWidth * (img.h / img.w);
        return { ...img, titleBlock, imgHmmNatural };
      });

      const totalNeeded = blocks.reduce((acc, b) => acc + b.titleBlock + b.imgHmmNatural, 0) + gapY * Math.max(0, blocks.length - 1);
      const scale = totalNeeded > usableHeight ? (usableHeight / totalNeeded) : 1;

      let cursorY = margin + metricsHeight;

      for (const b of blocks) {
        // Título
        if (b.title) {
          pdf.setFontSize(8 * Math.max(0.7, scale));
          pdf.setTextColor(40);
          pdf.text(b.title, margin, cursorY + 2.5 * Math.max(0.7, scale));
          cursorY += b.titleBlock * scale;
        }

        // Imagem escalada
        const finalImgHmm = b.imgHmmNatural * scale;
        const finalW = finalImgHmm * (b.w / b.h);
        pdf.addImage(b.dataUrl, 'PNG', margin, cursorY, finalW, finalImgHmm);
        cursorY += finalImgHmm + gapY * scale;
      }

      // Rodapé da página (usar página atual)
      renderFooter(pdf, pageWidth, pageHeight, margin, footerText, currentPageNumber, pageLabel);
    } else if (requestSequential) {
      // Empilhamento sequencial: adiciona gráficos até estourar a página, então quebra
      const footerReserve = 8; // espaço para rodapé
      let cursorY = margin;
      const maxY = pageHeight - margin - footerReserve;

      const renderFooterCurrent = () => renderFooter(pdf, pageWidth, pageHeight, margin, footerText, currentPageNumber, pageLabel);

      for (let i = 0; i < images.length; i++) {
        const img = images[i];
        const titleBlock = img.title ? (titleGapY + 6) : 0; // altura reservada ao título
        const imgWmm = availWidth;
        const imgHmmNatural = imgWmm * (img.h / img.w);

        // Se não couber nesta página, imprime rodapé e cria nova página
        if (cursorY + titleBlock + imgHmmNatural > maxY) {
          renderFooterCurrent();
          pdf.addPage();
          currentPageNumber++;
          cursorY = margin;
        }

        // Título
        if (img.title) {
          pdf.setFontSize(11);
          pdf.setTextColor(40);
          pdf.text(img.title, margin, cursorY + 4);
          cursorY += titleBlock;
        }

        // Imagem
        const finalImgHmm = Math.min(imgHmmNatural, maxY - cursorY);
        const finalW = finalImgHmm * (img.w / img.h);
        pdf.addImage(img.dataUrl, 'PNG', margin, cursorY, finalW, finalImgHmm);
        cursorY += finalImgHmm + gapY;
      }

      // Rodapé da última página
      renderFooterCurrent();
    } else {
      // Modo antigo: perPage itens por página
      for (let i = 0; i < images.length; i += perPage) {
        if (i > 0 || includeCover) {
          // nova página já foi adicionada após a capa, para as subsequentes adiciona aqui
          if (!(includeCover && i === 0)) {
            pdf.addPage();
            currentPageNumber++;
          }
        }

        const slice = images.slice(i, i + perPage);

        // Altura disponível por gráfico (considerando rodapé)
        const footerReserve = 8; // espaço para rodapé
        const usableHeight = availHeight - footerReserve;
        const slotHeight = (usableHeight - gapY * Math.max(0, slice.length - 1)) / slice.length;

        let cursorY = margin;

        for (const img of slice) {
          // Título do gráfico (se houver)
          if (img.title) {
            pdf.setFontSize(11);
            pdf.setTextColor(40);
            pdf.text(img.title, margin, cursorY + 4);
            cursorY += titleGapY + 6;
          }

          // Calcular dimensões mantendo proporção, cabendo em availWidth x slotHeight
          const imgWmm = availWidth;
          const imgHmmNatural = imgWmm * (img.h / img.w);
          const imgHmm = Math.min(imgHmmNatural, slotHeight);
          const finalW = imgHmm * (img.w / img.h);

          pdf.addImage(img.dataUrl, 'PNG', margin, cursorY, finalW, imgHmm);
          cursorY += imgHmm + gapY;
        }

        // Rodapé da página
        renderFooter(pdf, pageWidth, pageHeight, margin, footerText, currentPageNumber, pageLabel);
      }
    }

    pdf.save(`${filename}.pdf`);
    // sucesso: caller decide notificação
  } finally {
    // Nenhuma limpeza necessária (sem CSS temporário)
  }
}

/**
 * Exportar dados para CSV
 */
export const exportToCSV = (data: any[], filename: string) => {
  try {
    if (!data || data.length === 0) {
      // caller deve notificar ausência de dados
      return;
    }

    const headers = Object.keys(data[0]);
    const rows = data.map((row) =>
      headers.map((header) => {
        const value = row[header];
        // Escapar valores com vírgula ou quebra de linha
        if (typeof value === 'string' && (value.includes(',') || value.includes('\n'))) {
          return `"${value.replace(/"/g, '""')}"`;
        }
        return value ?? '';
      })
    );

    const csv = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');

    const link = document.createElement('a');
    link.href = `data:text/csv;charset=utf-8,${encodeURIComponent(csv)}`;
    link.download = `${filename}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // sucesso: caller decide notificação
  } catch (error) {
    console.error('Erro ao exportar CSV:', error);
    throw error;
  }
};

/**
 * Formatar dados de Vendas por Data para CSV
 */
export const formatSalesByDateForCSV = (data: any[], locale: string = 'pt-BR', t?: any) => {
  const currencyFormatter = new Intl.NumberFormat(locale, { style: 'currency', currency: 'BRL' });

  const headerData = t ? t('csv.data') : 'Data';
  const headerRevenue = t ? t('csv.revenue') : 'Faturamento (R$)';

  return data.map(item => {
    // Tentar formatar a data se for um formato que possamos reconhecer
    let formattedDate = item.label || '';
    try {
      // Se for um formato ISO (YYYY-MM-DD)
      if (formattedDate.match(/^\d{4}-\d{2}-\d{2}/)) {
        // Extrair dia, mês e ano diretamente da string
        const [year, month, day] = formattedDate.split('T')[0].split('-');
        formattedDate = `${day}/${month}/${year}`;
      }
    } catch (e) {
      // Se der erro, manter o valor original
    }

    return {
      [headerData]: formattedDate,
      [headerRevenue]: currencyFormatter.format(item.value || 0)
    };
  });
};

/**
 * Formatar dados de Vendas por Canal para CSV
 */
export const formatSalesByChannelForCSV = (data: any[], locale: string = 'pt-BR', t?: any) => {
  const currencyFormatter = new Intl.NumberFormat(locale, { style: 'currency', currency: 'BRL' });
  const percentFormatter = new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 2 });

  const total = data.reduce((sum, item) => sum + (item.revenue || 0), 0);

  const headerChannel = t ? t('csv.channel') : 'Canal';
  const headerRevenue = t ? t('csv.revenue') : 'Faturamento (R$)';
  const headerPercentage = t ? t('csv.percentage') : 'Percentual';

  return data.map(item => ({
    [headerChannel]: item.channel || '',
    [headerRevenue]: currencyFormatter.format(item.revenue || 0),
    [headerPercentage]: percentFormatter.format((item.revenue || 0) / total)
  }));
};

/**
 * Formatar dados de Top Produtos para CSV
 */
export const formatTopProductsForCSV = (data: any[], locale: string = 'pt-BR', t?: any) => {
  const currencyFormatter = new Intl.NumberFormat(locale, { style: 'currency', currency: 'BRL' });
  const percentFormatter = new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 2 });

  const totalRevenue = data.reduce((sum, item) => sum + (item.revenue || 0), 0);

  const headerProduct = t ? t('csv.product') : 'Produto';
  const headerQuantity = t ? t('csv.quantity') : 'Quantidade';
  const headerRevenue = t ? t('csv.revenue') : 'Faturamento (R$)';
  const headerPercentage = t ? t('csv.percentage') : 'Percentual';

  return data.map(item => ({
    [headerProduct]: item.name || '',
    [headerQuantity]: item.quantity || 0,
    [headerRevenue]: currencyFormatter.format(item.revenue || 0),
    [headerPercentage]: percentFormatter.format((item.revenue || 0) / totalRevenue)
  }));
};
