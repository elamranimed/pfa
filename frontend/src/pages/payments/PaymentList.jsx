import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../../components/layout/DashboardLayout";
import Card from "../../components/common/Card";
import Table from "../../components/common/Table";
import Pagination from "../../components/common/Pagination";
import Button from "../../components/common/Button";
import Loading from "../../components/common/Loading";
import Badge from "../../components/common/Badge";
import Invoice from "../../components/invoice/Invoice";
import { paymentService } from "../../services";
import { formatDate, formatCurrency } from "../../utils/helpers";
import { FiDollarSign, FiEdit2, FiFileText } from "react-icons/fi";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";

const PaymentList = () => {
  const navigate = useNavigate();
  const { isAdmin, isSecretary } = useAuth();
  const canModify = isAdmin || isSecretary; // Only Admin & Secrétaire can create/edit payments
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [showInvoice, setShowInvoice] = useState(false);

  useEffect(() => {
    fetchPayments();
  }, [page]);

  const fetchPayments = async () => {
    try {
      setLoading(true);
      const response = await paymentService.getPayments({ page, limit: 10 });
      setPayments(response.data?.payments || []);
      setTotalPages(response.data?.pagination?.pages || 1);
    } catch (error) {
      toast.error("Erreur lors du chargement des paiements");
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleViewInvoice = async (paymentId) => {
    try {
      const response = await paymentService.getPayment(paymentId);
      setSelectedPayment(response.data?.payment);
      setShowInvoice(true);
    } catch (error) {
      toast.error("Erreur lors du chargement de la facture");
      console.error("Error:", error);
    }
  };

  const columns = [
    {
      key: "invoiceNumber",
      label: "N° Facture",
      render: (payment) => payment.invoiceNumber,
    },
    {
      key: "date",
      label: "Date",
      render: (payment) => formatDate(payment.paymentDate),
    },
    {
      key: "patient",
      label: "Patient",
      render: (payment) => (
        <div>
          <div className="font-medium">
            {payment.patient?.firstName} {payment.patient?.lastName}
          </div>
        </div>
      ),
    },
    {
      key: "amount",
      label: "Montant",
      render: (payment) => (
        <span className="font-semibold text-green-600">
          {formatCurrency(payment.amount)}
        </span>
      ),
    },
    {
      key: "method",
      label: "Méthode",
      render: (payment) => payment.paymentMethod,
    },
    {
      key: "status",
      label: "Statut",
      render: (payment) => (
        <Badge variant={payment.status === "Payé" ? "success" : "warning"}>
          {payment.status}
        </Badge>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      render: (payment) => (
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => handleViewInvoice(payment._id)}
          >
            <FiFileText className="mr-1" />
            Facture
          </Button>
          {canModify && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => navigate(`/payments/${payment._id}/edit`)}
            >
              <FiEdit2 className="mr-1" />
              Modifier
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Paiements</h1>
            <p className="text-gray-600">Gérer tous les paiements</p>
          </div>
          {canModify && (
            <Button onClick={() => navigate("/payments/new")}>
              <FiDollarSign className="mr-2" />
              Nouveau Paiement
            </Button>
          )}
        </div>

        <Card>
          {loading ? (
            <Loading />
          ) : (
            <>
              <Table
                columns={columns}
                data={payments}
                emptyMessage="Aucun paiement trouvé"
              />
              {totalPages > 1 && (
                <div className="mt-4">
                  <Pagination
                    currentPage={page}
                    totalPages={totalPages}
                    onPageChange={setPage}
                  />
                </div>
              )}
            </>
          )}
        </Card>
      </div>

      {/* Invoice Modal */}
      {showInvoice && selectedPayment && (
        <Invoice
          payment={selectedPayment}
          onClose={() => {
            setShowInvoice(false);
            setSelectedPayment(null);
          }}
        />
      )}
    </DashboardLayout>
  );
};

export default PaymentList;
