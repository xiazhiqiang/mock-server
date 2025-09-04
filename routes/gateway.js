var express = require("express");
var router = express.Router();
const { v4: uuidv4 } = require("uuid");

let taskMap = new Map(); // 暂存task信息

// 创建任务
router.post("/aigc/t2i/image-synthesis", function (req, res, next) {
  //   {
  //   "cfg": 7.5,
  //   "model": "flux",
  //   "num_images_per_prompt": 1,
  //   "num_inference_steps": 50,
  //   "prompt": "a beautiful landscape",
  //   "seed": 42,
  //   "size": "1024*1024"
  // }
  const task_id = uuidv4();
  const taskInfo = { task_id, status: "init", createTime: +Date.now() };
  taskMap.set(task_id, taskInfo);

  res.json({ success: true, ...taskInfo });
});

// 获取任务
router.get("/task", function (req, res, next) {
  // 入参
  //   {
  //   "task_id": "b79330f7-07ca-4425-a663-ead83376f2a5"
  // }
  const task_id = req.query.task_id;
  if (!task_id || !taskMap.has(task_id)) {
    res.json({ success: false, message: "task_id is not found" });
    return;
  }

  const taskInfo = taskMap.get(task_id);
  const timeDifferent = +Date.now() - taskInfo.createTime;

  // 若 20s <= 当前时间 - 创建时间 < 90s，则返回任务处理中：status=running
  if (
    taskInfo.status === "init" &&
    timeDifferent >= 5000 &&
    timeDifferent < 10000
  ) {
    taskInfo.status = "running";
    taskMap.set(task_id, taskInfo);
    res.json({ success: true, message: "task is running", ...taskInfo });
  } else if (taskInfo.status === "running" && timeDifferent >= 10000) {
    // 若当前时间 - 创建时间 > 90s，则返回任务处理完成：status=success
    taskInfo.status = "success";
    taskInfo.result = {
      elapsed_time: "17.75 sec",
      message: "Image generated successfully",
      metadata: {
        image_height: 1024,
        image_width: 1024,
        model: "FLUX.1-schnell",
        num_images: 1,
        seed: 42,
      },
      output: [
        "https://img.alicdn.com/imgextra/i2/O1CN01XRZO8I1wD5bYGeVZX_!!6000000006273-2-tps-1024-1024.png",
      ],
      task_id,
    };
    taskMap.set(task_id, taskInfo);

    res.json({
      success: true,
      message: "Image generation completed successfully",
      ...taskInfo,
    });
  } else {
    res.json({ success: true, ...taskInfo });
  }
});

module.exports = router;
