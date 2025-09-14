import { Card } from "primereact/card";
import { Chart } from "primereact/chart";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { useEffect, useState } from "react";
import "./Dashboard.scss";
import { BoardStats, getBoardStats } from "../../common/queries/board.queries";
import Loader from "../../common/components/loader/Loader";

interface StationSummary {
  code: string;
  name: string;
  totalAmount: number;
  paymentCount: number;
  lastPaymentDate: string;
}

export default function Dashboard() {
  const [stats, setStats] = useState<BoardStats | null>(null);
  const [isFetchingStats, setIsFetchingStats] = useState(false);

  const fetchStats = async () => {
    setIsFetchingStats(true);
    try {
      const stats = await getBoardStats();
      setStats(stats);
    } catch (error) {
      console.error("Error fetching stats:", error);
    } finally {
      setIsFetchingStats(false);
    }
  };

  const paymentMethodsData = {
    labels: ["Espèce", "Chèque", "Virement"],
    datasets: [
      {
        data: [45, 35, 20],
        backgroundColor: ["#22C55E", "#3B82F6", "#F59E0B"],
      },
    ],
  };

  const monthlyData = {
    labels: [
      "Jan",
      "Fév",
      "Mar",
      "Avr",
      "Mai",
      "Jun",
      "Jul",
      "Aoû",
      "Sep",
      "Oct",
      "Nov",
      "Déc",
    ],
    datasets: [
      {
        label: "Montant total des versements",
        data: [
          1200000, 1500000, 1800000, 1300000, 1600000, 1400000, 1900000,
          1700000, 1500000, 1600000, 1800000, 2000000,
        ],
        borderColor: "#3B82F6",
        tension: 0.4,
        fill: true,
        backgroundColor: "rgba(59, 130, 246, 0.1)",
      },
    ],
  };

  const topStations: StationSummary[] = [
    {
      code: "CI-001",
      name: "Centre des Impôts de Cotonou",
      totalAmount: 5200000,
      paymentCount: 15,
      lastPaymentDate: "2025-03-01",
    },
    {
      code: "CI-002",
      name: "Centre des Impôts de Porto-Novo",
      totalAmount: 4800000,
      paymentCount: 12,
      lastPaymentDate: "2025-03-03",
    },
    {
      code: "CI-003",
      name: "Centre des Impôts de Parakou",
      totalAmount: 3200000,
      paymentCount: 8,
      lastPaymentDate: "2025-03-02",
    },
  ];

  const formatAmount = (amount: number) => {
    return `${amount.toLocaleString("fr-FR")} F CFA`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("fr-FR");
  };

  const renderStats = () => {
    if (!stats || isFetchingStats) {
      return <Loader />;
    }

    return (
      <div className="Dashboard-stats">
        <Card className="Dashboard-stats-card">
          <div className="Dashboard-stats-card-content">
            <i className="pi pi-money-bill" />
            <div>
              <h3>{formatAmount(stats.totalPaymentsAmount)}</h3>
              <p>Montant total des versements</p>
            </div>
          </div>
        </Card>

        <Card className="Dashboard-stats-card">
          <div className="Dashboard-stats-card-content">
            <i className="pi pi-file" />
            <div>
              <h3>{stats.paymentCount}</h3>
              <p>Nombre de versements</p>
            </div>
          </div>
        </Card>

        <Card className="Dashboard-stats-card">
          <div className="Dashboard-stats-card-content">
            <i className="pi pi-building" />
            <div>
              <h3>{stats.stationCount}</h3>
              <p>Nombre de postes</p>
            </div>
          </div>
        </Card>

        <Card className="Dashboard-stats-card">
          <div className="Dashboard-stats-card-content">
            <i className="pi pi-chart-line" />
            <div>
              <h3>{formatAmount(stats.averageAmount)}</h3>
              <p>Montant moyen par versement</p>
            </div>
          </div>
        </Card>
      </div>
    );
  };

  useEffect(() => {
    fetchStats();
  }, []);

  return (
    <div className="Dashboard">
      <h1 className="Dashboard-title">Tableau de bord</h1>

      {renderStats()}

      {/* <div className="Dashboard-charts">
        <Card className="Dashboard-charts-card Dashboard-charts-card--large">
          <h2>Évolution des versements</h2>
          <Chart
            type="line"
            data={monthlyData}
            options={{
              plugins: {
                legend: {
                  display: false,
                },
              },
              scales: {
                y: {
                  beginAtZero: true,
                  ticks: {
                    callback: (value: number | string) =>
                      `${Number(value).toLocaleString("fr-FR")} F`,
                  },
                },
              },
            }}
          />
        </Card>

        <Card className="Dashboard-charts-card">
          <h2>Répartition par mode</h2>
          <Chart
            type="doughnut"
            data={paymentMethodsData}
            options={{
              cutout: "60%",
              plugins: {
                legend: {
                  position: "bottom",
                },
              },
            }}
          />
        </Card>
      </div> */}

      <Card className="Dashboard-table">
        <h2>Top postes</h2>
        {/* <DataTable
          value={topStations}
          className="Dashboard-table-content"
          rowHover
          responsiveLayout="scroll"
        >
          <Column field="code" header="Code" style={{ width: "10%" }} />
          <Column field="name" header="Nom du poste" style={{ width: "30%" }} />
          <Column
            field="totalAmount"
            header="Montant total"
            style={{ width: "20%" }}
            body={(rowData) => formatAmount(rowData.totalAmount)}
          />
          <Column
            field="paymentCount"
            header="Nombre de versements"
            style={{ width: "20%" }}
          />
          <Column
            field="lastPaymentDate"
            header="Dernier versement"
            style={{ width: "20%" }}
            body={(rowData) => formatDate(rowData.lastPaymentDate)}
          />
        </DataTable> */}
        <div>
          Aucune donnée disponible
        </div>
      </Card>
    </div>
  );
}
