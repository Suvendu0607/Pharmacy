using Microsoft.AspNetCore.Mvc;
using PharmacyAPI.Data;
using PharmacyAPI.Models;

namespace PharmacyAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class SalesController : ControllerBase
    {
        private readonly JsonDataService _dataService;

        public SalesController(JsonDataService dataService)
        {
            _dataService = dataService;
        }

        [HttpGet]
        public ActionResult<IEnumerable<SaleRecord>> GetSales()
        {
            var sales = _dataService.GetSales();
            return Ok(sales.OrderByDescending(s => s.SaleDate));
        }

        [HttpPost]
        public ActionResult<SaleRecord> RecordSale([FromBody] SaleRecord sale)
        {
            var medicines = _dataService.GetMedicines();
            var medicine = medicines.FirstOrDefault(m => m.Id == sale.MedicineId);

            if (medicine == null)
                return NotFound("Medicine not found");

            if (medicine.Quantity < sale.QuantitySold)
                return BadRequest("Insufficient quantity in stock");

            // Update medicine quantity
            medicine.Quantity -= sale.QuantitySold;
            _dataService.SaveMedicines(medicines);

            // Save sale record
            var sales = _dataService.GetSales();
            sale.Id = sales.Any() ? sales.Max(s => s.Id) + 1 : 1;
            sale.MedicineName = medicine.FullName;
            sale.SalePrice = medicine.Price;
            sale.TotalAmount = sale.QuantitySold * medicine.Price;
            sale.SaleDate = DateTime.Now;

            sales.Add(sale);
            _dataService.SaveSales(sales);

            return CreatedAtAction(nameof(GetSales), new { id = sale.Id }, sale);
        }
    }
}
