using Newtonsoft.Json;
using PharmacyAPI.Models;

namespace PharmacyAPI.Data
{
    public class JsonDataService
    {
        private readonly string _medicinesFilePath;
        private readonly string _salesFilePath;

        public JsonDataService(IWebHostEnvironment env)
        {
            var dataPath = Path.Combine(env.ContentRootPath, "Data");
            Directory.CreateDirectory(dataPath);
            
            _medicinesFilePath = Path.Combine(dataPath, "medicines.json");
            _salesFilePath = Path.Combine(dataPath, "sales.json");

            InitializeDataFiles();
        }

        private void InitializeDataFiles()
        {
            if (!File.Exists(_medicinesFilePath))
            {
                var sampleMedicines = new List<Medicine>
                {
                    new Medicine
                    {
                        Id = 1,
                        FullName = "Paracetamol 500mg",
                        Notes = "Common pain reliever and fever reducer",
                        ExpiryDate = DateTime.Now.AddDays(45),
                        Quantity = 150,
                        Price = 5.99m,
                        Brand = "HealthPlus"
                    },
                    new Medicine
                    {
                        Id = 2,
                        FullName = "Amoxicillin 250mg",
                        Notes = "Antibiotic for bacterial infections",
                        ExpiryDate = DateTime.Now.AddDays(15),
                        Quantity = 8,
                        Price = 12.50m,
                        Brand = "MediCare"
                    },
                    new Medicine
                    {
                        Id = 3,
                        FullName = "Ibuprofen 400mg",
                        Notes = "Anti-inflammatory pain reliever",
                        ExpiryDate = DateTime.Now.AddDays(90),
                        Quantity = 200,
                        Price = 7.25m,
                        Brand = "PharmaGlobal"
                    },
                    new Medicine
                    {
                        Id = 4,
                        FullName = "Omeprazole 20mg",
                        Notes = "Reduces stomach acid production",
                        ExpiryDate = DateTime.Now.AddDays(120),
                        Quantity = 5,
                        Price = 15.00m,
                        Brand = "WellnessCo"
                    },
                    new Medicine
                    {
                        Id = 5,
                        FullName = "Cetirizine 10mg",
                        Notes = "Antihistamine for allergies",
                        ExpiryDate = DateTime.Now.AddDays(10),
                        Quantity = 75,
                        Price = 8.99m,
                        Brand = "AllergyRelief"
                    }
                };
                SaveMedicines(sampleMedicines);
            }

            if (!File.Exists(_salesFilePath))
            {
                SaveSales(new List<SaleRecord>());
            }
        }

        public List<Medicine> GetMedicines()
        {
            var json = File.ReadAllText(_medicinesFilePath);
            return JsonConvert.DeserializeObject<List<Medicine>>(json) ?? new List<Medicine>();
        }

        public void SaveMedicines(List<Medicine> medicines)
        {
            var json = JsonConvert.SerializeObject(medicines, Formatting.Indented);
            File.WriteAllText(_medicinesFilePath, json);
        }

        public List<SaleRecord> GetSales()
        {
            var json = File.ReadAllText(_salesFilePath);
            return JsonConvert.DeserializeObject<List<SaleRecord>>(json) ?? new List<SaleRecord>();
        }

        public void SaveSales(List<SaleRecord> sales)
        {
            var json = JsonConvert.SerializeObject(sales, Formatting.Indented);
            File.WriteAllText(_salesFilePath, json);
        }
    }
}
