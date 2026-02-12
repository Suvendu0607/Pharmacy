namespace PharmacyAPI.Models
{
    public class Medicine
    {
        public int Id { get; set; }
        public string FullName { get; set; } = string.Empty;
        public string Notes { get; set; } = string.Empty;
        public DateTime ExpiryDate { get; set; }
        public int Quantity { get; set; }
        public decimal Price { get; set; }
        public string Brand { get; set; } = string.Empty;
    }

    public class MedicineDto
    {
        public int Id { get; set; }
        public string FullName { get; set; } = string.Empty;
        public DateTime ExpiryDate { get; set; }
        public int Quantity { get; set; }
        public decimal Price { get; set; }
        public string Brand { get; set; } = string.Empty;
        public int DaysToExpiry { get; set; }
        public string ColorIndicator { get; set; } = "normal";
    }

    public class SaleRecord
    {
        public int Id { get; set; }
        public int MedicineId { get; set; }
        public string MedicineName { get; set; } = string.Empty;
        public int QuantitySold { get; set; }
        public decimal SalePrice { get; set; }
        public decimal TotalAmount { get; set; }
        public DateTime SaleDate { get; set; }
    }
}
