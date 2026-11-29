import { getThreadByUserId } from "@/libs/api/call/thread";
import { IThread } from "@/type/app";
import { AspectRatio, Image } from "@chakra-ui/react";
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

const Component_ProfileMedia: React.FC = () => {
  const [threadUser, setThreadUser] = useState<IThread[]>([]);
  const { userId } = useParams();

  const getThreadByUserIdFunc = React.useCallback(async () => {
    try {
      const res = await getThreadByUserId(Number(userId));
      setThreadUser(res.data.data);
    } catch (error) {
      console.log(error);
    }
  }, [userId]);

  useEffect(() => {
    getThreadByUserIdFunc();
  }, [getThreadByUserIdFunc]);

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "auto auto auto",
        gap: "4px",
      }}
    >
      {threadUser?.map((post) => (
        <React.Fragment key={post.id}>
          {post.image &&
            post.image.map((img, idx) => (
              <AspectRatio key={img.id ?? `${post.id}-${idx}`} ratio={1 / 1}>
                <Image src={img.image} objectFit="cover" />
              </AspectRatio>
            ))}
        </React.Fragment>
      ))}
    </div>
  );
};

export default Component_ProfileMedia;
