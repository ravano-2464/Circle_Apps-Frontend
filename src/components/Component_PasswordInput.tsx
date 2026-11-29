import React, { useState } from "react";
import {
  IconButton,
  Input,
  InputGroup,
  InputProps,
  InputRightElement,
} from "@chakra-ui/react";
import { FiEye, FiEyeOff } from "react-icons/fi";

interface IPasswordInputProps extends Omit<InputProps, "type"> {
  required?: boolean;
}

const Component_PasswordInput: React.FC<IPasswordInputProps> = ({
  marginBottom = 2,
  ...props
}) => {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <InputGroup marginBottom={marginBottom}>
      <Input
        type={showPassword ? "text" : "password"}
        color="var(--circle-text)"
        borderColor="gray"
        pr="2.75rem"
        {...props}
      />
      <InputRightElement>
        <IconButton
          aria-label={showPassword ? "Hide password" : "Show password"}
          icon={showPassword ? <FiEyeOff /> : <FiEye />}
          size="sm"
          variant="ghost"
          color="gray.400"
          _hover={{ color: "white", bg: "transparent" }}
          onClick={() => setShowPassword((prev) => !prev)}
          type="button"
        />
      </InputRightElement>
    </InputGroup>
  );
};

export default Component_PasswordInput;
