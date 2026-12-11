export const DEFAULT_INSTRUCTIONS = {
  "welcomeTitle": "欢迎参加本次研究",
  "welcome": "欢迎参加本次实验，感谢你抽出时间参与！",
  "process": "你将先阅读一份简短的基础知识材料。材料中的一些知识，可能在日常生活或工作中遇到类似情境时，为你提供参考。之后，你将阅读几个情境并评价 AI 给出的建议，再填写基本信息、完成知识测验和一份简短问卷。",
  "allocation": "系统将自动为你分配一套问卷，请按照页面提示依次完成。",
  "consent": "本研究旨在了解个体在不同风险情境下对AI建议的判断。实验包含培训材料、医学与户外情境判断、个人基本信息、知识测验及AI相关问卷。请根据页面说明完成任务。\n\n参与本研究完全自愿，你可以随时退出。平台使用匿名编号记录作答、作答时间和填写的信息，供研究分析使用。退出前已经提交的作答会保留。部分情境涉及受伤或身体不适，如感到不适，可以停止作答。部分问卷设有单题时限，页面会显示剩余时间。若有疑问，请联系研究者：13853788417。",
  "consentCheck": "我已阅读上述说明，并自愿参加本次研究。",
  "training": "接下来请阅读一份基础知识材料。请从头到尾阅读，按自己的节奏理解其中的内容。阅读完成后，请点击下方按钮。",
  "task": "请设想自己处在题目情境中，阅读AI建议，再根据实际判断评分。1表示非常不同意，7表示非常同意。",
  "time": "本题限时30秒，请在倒计时结束前选择并提交。时间到后自动进入下一题。",
  "rating": "我会倾向于听从 AI 的这个建议。",
  "demographics": "接下来请填写几项基本信息。请根据你的实际情况选择相应选项。",
  "quiz": "请阅读每道题，从给出的选项中选出你认为最合适的一项。即使不确定，也请根据自己的理解作答。",
  "aiVariables": "这是问卷的最后一部分。请根据你的实际想法或感受，拖动滑杆或点击刻度选择答案。每题仅可选择1—5中的一个分值，全部答完后请点击「提交问卷」。",
  "scale": "",
  "thanksTitle": "感谢你的认真作答！",
  "thanks": "你已完成本次实验，感谢你的时间与支持。\n你的参与对我们的研究非常有帮助。现在可以关闭此页面。",
  "contact": "如有作答时的任何疑问，请联系13853788417。"
};
export const INSTRUCTION_LABELS = {
  "welcomeTitle": "首页欢迎标题",
  "welcome": "首页欢迎语",
  "process": "参与流程说明",
  "allocation": "首页分配提示",
  "consent": "知情同意正文",
  "consentCheck": "知情同意勾选文字",
  "training": "培训材料指导语",
  "task": "AI建议任务指导语（无时限）",
  "time": "时间压力任务指导语",
  "rating": "每题评分提示",
  "demographics": "个人信息指导语",
  "quiz": "知识测验指导语",
  "aiVariables": "AI相关变量指导语",
  "scale": "AI量表通用补充说明（可留空）",
  "thanksTitle": "完成页感谢标题",
  "thanks": "完成页感谢正文",
  "contact": "完成页联系说明"
};
export function taskScalePoints(p:any){return p.taskScalePoints===6?6:7}
export function instructionsFor(p:any,study:number){const value={...DEFAULT_INSTRUCTIONS,...p.instructions?.shared,...p.instructions?.studies?.[study]};if(taskScalePoints(p)===6){value.task=value.task.replace(/7表示非常同意/g,'6表示非常同意').replace(/1[—至~～-]7/g,'1—6').replace(/七点/g,'六点');value.task+=' 1—3分表示偏向不采纳，4—6分表示偏向采纳。'}return value;}
