// 移植 assistant-ui elements/model-selector.aui.tsx 里一体式的 ModelSelector，
// 去掉向 @assistant-ui/react 运行时注册选择的 ModelSelectorModelContext，其余照原作
import { memo } from "react";
import {
  ModelSelectorContent,
  ModelSelectorRoot,
  ModelSelectorTrigger,
  type ModelSelectorProps,
} from "./model-selector";

const ModelSelectorImpl = ({
  searchable,
  variant,
  size,
  align,
  className,
  contentClassName,
  ...rootProps
}: ModelSelectorProps) => {
  return (
    <ModelSelectorRoot {...rootProps}>
      <ModelSelectorTrigger
        variant={variant}
        size={size}
        className={className}
      />
      <ModelSelectorContent
        {...(align !== undefined ? { align } : {})}
        className={contentClassName}
        searchable={searchable ?? false}
      />
    </ModelSelectorRoot>
  );
};

export const ModelSelector = memo(ModelSelectorImpl);
