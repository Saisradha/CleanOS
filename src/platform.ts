type Reply = {
  returnValue?: boolean;
  exist?: boolean;
  errorText?: string;
  errorCode?: number;
  apps?: { id: string; title: string; visible?: boolean }[];
};
declare const webOS: {
  service: {
    request: (uri: string, options: object) => { cancel: () => void };
  };
  platformBack: () => void;
};
function service(method: string, parameters: object): Promise<Reply> {
  return new Promise((resolve, reject) => {
    if (!("PalmServiceBridge" in window)) {
      reject(new Error("This action requires an LG TV."));
      return;
    }
    const timer = setTimeout(
      () => reject(new Error("The TV did not respond in time.")),
      4500,
    );
    const finish = (reply: Reply) => {
      clearTimeout(timer);
      if (reply.returnValue === true) resolve(reply);
      else reject(new Error(reply.errorText || "The TV declined the request."));
    };
    try {
      webOS.service.request("luna://com.webos.applicationManager", {
        method,
        parameters,
        onSuccess: finish,
        onFailure: finish,
      });
    } catch (e) {
      clearTimeout(timer);
      reject(e);
    }
  });
}
