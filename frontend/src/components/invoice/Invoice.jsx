import { useRef, useState, useEffect } from "react";
import { useReactToPrint } from "react-to-print";
import html2pdf from "html2pdf.js";
import Button from "../common/Button";
import { formatDate, formatCurrency } from "../../utils/helpers";
import { settingsService } from "../../services";
import { FiPrinter, FiX, FiDownload } from "react-icons/fi";

const Invoice = ({ payment, onClose }) => {
  const componentRef = useRef();
  const [cabinetInfo, setCabinetInfo] = useState({
    cabinetName: "Cabinet Médical",
    address: "123 Avenue Mohammed V",
    city: "Casablanca",
    country: "Maroc",
    phone: "+212 5 22 XX XX XX",
    email: "contact@cabinet.ma",
  });

  useEffect(() => {
    fetchCabinetInfo();
  }, []);

  const fetchCabinetInfo = async () => {
    try {
      const response = await settingsService.getSettings();
      const settings = response.data?.settings;
      if (settings) {
        setCabinetInfo({
          cabinetName: settings.cabinetName || "Cabinet Médical",
          address: settings.address || "123 Avenue Mohammed V",
          city: settings.city || "Casablanca",
          country: settings.country || "Maroc",
          phone: settings.phone || "+212 5 22 XX XX XX",
          email: settings.email || "contact@cabinet.ma",
        });
      }
    } catch (error) {
      console.error("Error fetching cabinet info:", error);
      // Keep default values
    }
  };

  const handlePrint = useReactToPrint({
    contentRef: componentRef,
    documentTitle: `Facture_${payment.invoiceNumber}`,
  });

  const handleDownload = () => {
    const element = componentRef.current;
    const opt = {
      margin: 10,
      filename: `Facture_${payment.invoiceNumber}.pdf`,
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true },
      jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
    };

    html2pdf().set(opt).from(element).save();
  };

  if (!payment) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header Actions */}
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center">
          <h2 className="text-xl font-bold text-gray-900">Facture</h2>
          <div className="flex gap-2">
            <Button onClick={handlePrint} variant="outline" size="sm">
              <FiPrinter className="mr-2" />
              Imprimer
            </Button>
            <Button onClick={handleDownload} variant="outline" size="sm">
              <FiDownload className="mr-2" />
              Télécharger PDF
            </Button>
            <Button onClick={onClose} variant="outline" size="sm">
              <FiX className="mr-2" />
              Fermer
            </Button>
          </div>
        </div>

        {/* Invoice Content */}
        <div ref={componentRef} className="p-8 bg-white">
          {/* Header */}
          <div className="flex justify-between items-start mb-8">
            <div>
              <h1 className="text-3xl font-bold text-blue-600 mb-2">
                {cabinetInfo.cabinetName}
              </h1>
              <p className="text-gray-600">{cabinetInfo.address}</p>
              <p className="text-gray-600">
                {cabinetInfo.city}, {cabinetInfo.country}
              </p>
              <p className="text-gray-600">Tél: {cabinetInfo.phone}</p>
              <p className="text-gray-600">Email: {cabinetInfo.email}</p>
            </div>
            <div className="text-right">
              <div className="text-4xl font-bold text-gray-800 mb-2">
                FACTURE
              </div>
              <div className="text-lg font-mono text-gray-600">
                {payment.invoiceNumber}
              </div>
            </div>
          </div>

          {/* Invoice Details */}
          <div className="grid grid-cols-2 gap-8 mb-8">
            <div>
              <h3 className="text-sm font-semibold text-gray-500 uppercase mb-2">
                Facturé à:
              </h3>
              <div className="text-gray-800">
                <p className="font-semibold text-lg">
                  {payment.patient?.firstName} {payment.patient?.lastName}
                </p>
                {payment.patient?.phone && (
                  <p className="text-sm text-gray-600">
                    Tél: {payment.patient.phone}
                  </p>
                )}
                {payment.patient?.email && (
                  <p className="text-sm text-gray-600">
                    Email: {payment.patient.email}
                  </p>
                )}
              </div>
            </div>
            <div className="text-right">
              <div className="mb-3">
                <span className="text-sm text-gray-500">Date de paiement:</span>
                <p className="font-semibold text-gray-800">
                  {formatDate(payment.paymentDate)}
                </p>
              </div>
              <div className="mb-3">
                <span className="text-sm text-gray-500">Mode de paiement:</span>
                <p className="font-semibold text-gray-800">
                  {payment.paymentMethod}
                </p>
              </div>
              {payment.transactionId && (
                <div>
                  <span className="text-sm text-gray-500">ID Transaction:</span>
                  <p className="font-mono text-sm text-gray-800">
                    {payment.transactionId}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Invoice Table */}
          <div className="mb-8">
            <table className="w-full">
              <thead>
                <tr className="border-b-2 border-gray-300">
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                    Description
                  </th>
                  <th className="text-center py-3 px-4 text-sm font-semibold text-gray-700">
                    Quantité
                  </th>
                  <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">
                    Prix unitaire
                  </th>
                  <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">
                    Total
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-gray-200">
                  <td className="py-4 px-4">
                    <div>
                      <p className="font-medium text-gray-800">
                        {payment.description || "Consultation médicale"}
                      </p>
                      {payment.consultation && (
                        <p className="text-sm text-gray-500">
                          Consultation du{" "}
                          {formatDate(payment.consultation.consultationDate)}
                        </p>
                      )}
                    </div>
                  </td>
                  <td className="py-4 px-4 text-center text-gray-800">1</td>
                  <td className="py-4 px-4 text-right text-gray-800">
                    {formatCurrency(payment.amount)}
                  </td>
                  <td className="py-4 px-4 text-right font-semibold text-gray-800">
                    {formatCurrency(payment.amount)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="flex justify-end mb-8">
            <div className="w-64">
              <div className="flex justify-between py-2 border-b border-gray-200">
                <span className="text-gray-600">Sous-total:</span>
                <span className="text-gray-800">
                  {formatCurrency(payment.amount)}
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-200">
                <span className="text-gray-600">TVA (0%):</span>
                <span className="text-gray-800">{formatCurrency(0)}</span>
              </div>
              <div className="flex justify-between py-3 border-t-2 border-gray-300">
                <span className="text-lg font-bold text-gray-800">Total:</span>
                <span className="text-lg font-bold text-blue-600">
                  {formatCurrency(payment.amount)}
                </span>
              </div>
            </div>
          </div>

          {/* Status Badge */}
          <div className="mb-8">
            <div
              className={`inline-block px-4 py-2 rounded-lg font-semibold ${
                payment.status === "Payé"
                  ? "bg-green-100 text-green-800"
                  : payment.status === "Annulé"
                  ? "bg-red-100 text-red-800"
                  : "bg-yellow-100 text-yellow-800"
              }`}
            >
              Statut: {payment.status}
            </div>
          </div>

          {/* Notes */}
          {payment.notes && (
            <div className="mb-8 p-4 bg-gray-50 rounded-lg">
              <h4 className="text-sm font-semibold text-gray-700 mb-2">
                Notes:
              </h4>
              <p className="text-sm text-gray-600">{payment.notes}</p>
            </div>
          )}

          {/* Footer */}
          <div className="border-t pt-6 mt-8">
            <div className="text-center text-sm text-gray-500">
              <p>Merci pour votre confiance!</p>
              <p className="mt-2">
                Cette facture est générée automatiquement et ne nécessite pas de
                signature.
              </p>
              <p className="mt-2 font-mono text-xs text-gray-400">
                Généré le {formatDate(new Date())}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Invoice;
