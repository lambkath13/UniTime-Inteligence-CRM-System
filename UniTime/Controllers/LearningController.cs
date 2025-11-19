using Microsoft.AspNetCore.Mvc;
using UniTimeCRM.Infrastructure.ML;

[ApiController]
[Route("api/ml/predict")]
public class LearningController : ControllerBase
{
    private readonly MLRegressionService _mlService;
    public LearningController(MLRegressionService mlService) => _mlService = mlService;

    public class PredictionDto
    {
        public float Attendance { get; set; }
        public float Quiz1 { get; set; }
        public float Midterm { get; set; }
        public float Quiz2 { get; set; }
    }

    [HttpPost]
    public IActionResult Predict([FromBody] PredictionDto dto)
    {
        var result = _mlService.Predict(dto.Attendance, dto.Quiz1, dto.Midterm, dto.Quiz2);
        return Ok(new { predicted_final_exam = result });
    }
}
