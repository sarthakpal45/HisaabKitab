
(async () => {
  await SW.ready;

  const $ = id => document.getElementById(id);
  const { fmt } = SW;
  const sel = $('mf');

  sel.innerHTML = [0, 1, 2, 3, 4, 5]
    .map(i => {
      const k = SW.mkey(-i);
      return `<option value="${k}">${SW.mlong(k)}</option>`;
    })
    .join('');

  function render() {
    const c = SW.mkey(0);
    const p = SW.mkey(-1);

    const bal = SW.bal(c);
    const inc = SW.inc(c);
    const ex = SW.exp(c);

    // Summary cards
    $('stats').innerHTML =
      SW.stat('Total balance', fmt(bal), SW.delta(bal, SW.bal(p)), 'wallet') +
      SW.stat('Monthly income', fmt(inc), SW.delta(inc, SW.inc(p)), 'down') +
      SW.stat('Monthly expenses', fmt(ex), SW.delta(ex, SW.exp(p), 1), 'up') +
      SW.stat('Savings', fmt(inc - ex), SW.delta(inc - ex, SW.inc(p) - SW.exp(p)), 'save');

    // Income vs expenses chart
    const m = sel.value;
    const ks = [5, 4, 3, 2, 1, 0].map(i => SW.shift(m, -i));
    const baseOptions = SW.bo();

    SW.chart('bar', {
      type: 'bar',

      data: {
        labels: ks.map(SW.mshort),

        datasets: [
          {
            label: 'Income',
            data: ks.map(k => SW.inc(k)),
            backgroundColor: SW.css('--inc'),
            borderRadius: 7,
            borderSkipped: false,
            maxBarThickness: 38,
            categoryPercentage: 0.65,
            barPercentage: 0.8
          },
          {
            label: 'Expenses',
            data: ks.map(k => SW.exp(k)),
            backgroundColor: SW.css('--exp'),
            borderRadius: 7,
            borderSkipped: false,
            maxBarThickness: 38,
            categoryPercentage: 0.65,
            barPercentage: 0.8
          }
        ]
      },

      options: {
        ...baseOptions,
        maintainAspectRatio: false,

        plugins: {
          ...baseOptions.plugins,

          legend: {
            display: true,
            position: 'top',
            align: 'end',
            labels: {
              usePointStyle: true,
              pointStyle: 'circle',
              boxWidth: 8,
              boxHeight: 8,
              padding: 18
            }
          },

          tooltip: {
            ...baseOptions.plugins?.tooltip,
            callbacks: {
              label: item => ` ${item.dataset.label}: ${fmt(item.parsed.y)}`
            }
          }
        },

        scales: {
          x: {
            grid: {
              display: false
            },
            border: {
              display: false
            },
            ticks: {
              color: SW.css('--mut'),
              font: {
                size: 11
              }
            }
          },

          y: {
            beginAtZero: true,
            grid: {
              color: SW.css('--bd'),
              drawTicks: false
            },
            border: {
              display: false
            },
            ticks: {
              color: SW.css('--mut'),
              padding: 10,
              callback: value => fmt(value)
            }
          }
        }
      }
    });

    // Spending by category
    const by = {};

    SW.D.tx.forEach(t => {
      if (t.type === 'expense' && t.date.startsWith(m)) {
        by[t.category] = (by[t.category] || 0) + t.amount;
      }
    });

    const e = Object.entries(by).sort((a, b) => b[1] - a[1]);
    const tot = e.reduce((a, x) => a + x[1], 0);

    $('dt').textContent = tot
      ? `${fmt(tot)} spent in ${SW.mlong(m)}`
      : `No expenses in ${SW.mlong(m)}`;

    SW.chart('don', {
      type: 'doughnut',

      data: {
        labels: e.length ? e.map(x => x[0]) : ['No expenses'],

        datasets: [
          {
            data: e.length ? e.map(x => x[1]) : [1],

            backgroundColor: e.length
              ? e.map(x => SW.cc[x[0]] || SW.css('--pri'))
              : [SW.css('--bd')],

            borderWidth: 3,
            borderColor: SW.css('--card'),
            borderRadius: e.length ? 5 : 0,
            hoverOffset: e.length ? 7 : 0,
            spacing: e.length ? 2 : 0
          }
        ]
      },

      options: {
        cutout: '68%',
        maintainAspectRatio: false,

        animation: {
          animateRotate: true,
          duration: 700
        },

        plugins: {
          legend: {
            display: !!tot,
            position: 'bottom',

            labels: {
              usePointStyle: true,
              pointStyle: 'circle',
              boxWidth: 8,
              boxHeight: 8,
              padding: 16,
              color: SW.css('--mut'),
              font: {
                size: 11
              }
            }
          },

          tooltip: {
            enabled: !!tot,

            callbacks: {
              label: item => {
                const percentage = Math.round((item.parsed / tot) * 100);
                return ` ${item.label}: ${fmt(item.parsed)} (${percentage}%)`;
              }
            }
          }
        }
      },

      plugins: [
        {
          id: 'emptyCenterText',

          afterDraw(chart) {
            if (tot) return;

            const arc = chart.getDatasetMeta(0).data[0];
            if (!arc) return;

            const ctx = chart.ctx;

            ctx.save();
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = SW.css('--mut');
            ctx.font = '500 12px sans-serif';
            ctx.fillText('No expenses', arc.x, arc.y);
            ctx.restore();
          }
        }
      ]
    });

    // Recent transactions
    $('rows').innerHTML =
      SW.sorted()
        .slice(0, 6)
        .map(t => SW.row(t))
        .join('') ||
      '<tr><td colspan="6" class="empty">No transactions yet. Add your first one to get started.</td></tr>';

    // Budget overview
    $('bg').innerHTML = SW.EXP
      .slice(0, 5)
      .map(k => SW.bud(k))
      .join('');
  }

  sel.onchange = render;
  SW.on(render);
  render();
})();
